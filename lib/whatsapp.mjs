import {
  createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual,
} from "node:crypto";

const appId = "1623350953168902";
const id = value => typeof value === "string" && /^[1-9]\d{0,24}$/.test(value);
const equal = (a, b) => {
  if (!a || !b) return false;
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};
const mac = (key, data) => createHmac("sha256", key).update(data).digest("hex");
const reply = (status, body = "") => new Response(body, {
  status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" },
});

function seal(key, name, value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(name));
  const data = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

export function whatsapp(env = process.env, send = fetch) {
  const secret = env.META_APP_SECRET;
  const owner = env.META_CLIENT_BUSINESS_ID;
  const graph = "https://graph.facebook.com/v27.0";
  const key = Buffer.from(env.WA_ENCRYPTION_KEY || "", "base64");
  const store = env.UPSTASH_REDIS_REST_URL;
  const auth = env.UPSTASH_REDIS_REST_TOKEN;

  function ready() {
    return secret && id(owner) && key.length === 32 && auth &&
      /^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(store);
  }

  async function post(url, body, token, type = "application/x-www-form-urlencoded") {
    const headers = { "Content-Type": type };
    if (token) headers.Authorization = "Bearer " + token;
    const result = await send(url, {
      method: "POST", body, headers, redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!result.ok) throw new Error("Upstream unavailable");
    const data = await result.json();
    if (data.error) throw new Error("Upstream rejected request");
    return data;
  }

  async function redis(...command) {
    const data = await post(store, JSON.stringify(command), auth, "application/json");
    if (!Object.hasOwn(data, "result")) throw new Error("Invalid storage response");
    return data.result;
  }

  async function connect(waba, code, retry = false) {
    const name = "wa:" + appId + ":" + owner + ":" + waba + ":token";
    if (retry) {
      const saved = Buffer.from(await redis("GET", name), "base64");
      const cipher = createDecipheriv("aes-256-gcm", key, saved.subarray(0, 12));
      cipher.setAAD(Buffer.from(name));
      cipher.setAuthTag(saved.subarray(12, 28));
      const plain = Buffer.concat([cipher.update(saved.subarray(28)), cipher.final()]);
      return subscribe(waba, JSON.parse(plain.toString()).token);
    }
    const system = env.META_SYSTEM_USER_TOKEN;
    if (!code && !system) throw new Error("Missing system credential");
    const data = code
      ? await post(graph + "/oauth/access_token", new URLSearchParams({
          client_id: appId, client_secret: secret, code,
        }))
      : await post(graph + "/" + owner + "/system_user_access_tokens",
          new URLSearchParams({ fetch_only: "true", appsecret_proof: mac(secret, system) }), system);
    const token = data.access_token;
    if (typeof token !== "string" || !token) throw new Error("Missing token");
    const proof = mac(secret, token);
    // Confirm this WABA is accessible and owned by the intended client.
    const url = new URL(graph + "/" + waba);
    url.searchParams.set("fields", "id,owner_business_info");
    url.searchParams.set("appsecret_proof", proof);
    const res = await send(url.href, {
      headers: { Authorization: "Bearer " + token }, signal: AbortSignal.timeout(5000),
      redirect: "error", cache: "no-store",
    });
    if (!res.ok) throw new Error("Unable to verify account");
    const account = await res.json();
    if (account.id !== waba || account.owner_business_info?.id !== owner)
      throw new Error("Unexpected owner");
    // Persist before subscribing so a transient failure cannot lose a one-use exchange.
    if (await redis("SET", name, seal(key, name, { token, savedAt: Date.now() })) !== "OK")
      throw new Error("Token not saved");
    await subscribe(waba, token);
  }

  async function subscribe(waba, token) {
    const proof = mac(secret, token);
    const subscription = await post(graph + "/" + waba + "/subscribed_apps",
      new URLSearchParams({ appsecret_proof: proof }), token);
    if (subscription.success !== true) throw new Error("Subscription incomplete");
  }

  async function webhook(req) {
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      const challenge = q.get("hub.challenge");
      if (!ready() || !env.META_SYSTEM_USER_TOKEN) return reply(503);
      return q.get("hub.mode") === "subscribe" && challenge &&
        equal(q.get("hub.verify_token"), env.META_VERIFY_TOKEN)
        ? reply(200, challenge) : reply(403);
    }
    if (!secret) return reply(503);
    const raw = Buffer.from(await req.arrayBuffer());
    if (!equal(req.headers.get("x-hub-signature-256"), "sha256=" + mac(secret, raw)))
      return reply(403);
    let body;
    try { body = JSON.parse(raw.toString()); } catch { return reply(400); }
    if (body?.object !== "whatsapp_business_account" || !Array.isArray(body.entry))
      return reply(400);
    if (!ready()) return reply(503);
    try {
      for (const entry of body.entry) {
        if (!Array.isArray(entry?.changes)) return reply(400);
        for (const change of entry.changes) {
          const value = change?.value;
          const update = change?.field === "account_update";
          const info = update && value?.waba_info;
          const waba = info?.waba_id || entry.id;
          if (!id(waba) || !value) return reply(400);
          if (info?.owner_business_id && info.owner_business_id !== owner) continue;
          const prefix = "wa:" + appId + ":" + owner + ":" + waba;
          const hash = createHash("sha256").update(JSON.stringify([entry.time, change])).digest("hex");
          const name = prefix + ":event:" + hash;
          if (await redis("EXISTS", name)) continue;
          if (update && value.event === "PARTNER_ADDED") {
            if (info?.owner_business_id !== owner || !id(info.waba_id)) continue;
            await connect(waba);
          } else if (update && ["PARTNER_REMOVED", "PARTNER_APP_UNINSTALLED"].includes(value.event)) {
            await redis("DEL", prefix + ":token");
          } else if (!await redis("EXISTS", prefix + ":token")) continue;
          // Encrypted inbox. Keep retries idempotent and expire payloads after seven days.
          const saved = await redis("SET", name, seal(key, name, {
            waba, time: entry.time, change,
          }), "EX", 604800, "NX");
          if (saved !== "OK" && saved !== null) throw new Error("Event not stored");
        }
      }
      return reply(200, "OK");
    } catch { return reply(503, "Retry later"); }
  }

  async function exchange(req) {
    // Server-to-server only. Do not embed this bearer credential in the browser.
    const bearer = env.WA_EXCHANGE_SECRET;
    if (!bearer || bearer.length < 32) return reply(503);
    if (!equal(req.headers.get("authorization"), "Bearer " + bearer)) return reply(403);
    if (!ready()) return reply(503);
    const data = await req.json().catch(() => null);
    const retry = data?.retry_subscription === true && data.code === undefined;
    if (!id(data?.waba_id) || (!retry && (typeof data.code !== "string" ||
        !data.code.trim() || data.code.length > 4096))) return reply(400);
    try {
      await connect(data.waba_id, data.code, retry);
      return reply(200, "Connected");
    } catch { return reply(502, "Connection incomplete"); }
  }
  return { webhook, exchange };
}
