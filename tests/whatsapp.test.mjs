import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { whatsapp } from "../lib/whatsapp.mjs";

function fixture() {
  const env = {
    META_VERIFY_TOKEN: "verify", META_CLIENT_BUSINESS_ID: "123",
    META_SYSTEM_USER_TOKEN: "system", META_APP_SECRET: "secret",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "db",
    WA_EXCHANGE_SECRET: randomBytes(32).toString("hex"),
    WA_ENCRYPTION_KEY: randomBytes(32).toString("base64"),
  };
  const db = new Map(), calls = [];
  const state = { owner: "123", success: true, db, calls, env };
  const sign = data => createHmac("sha256", env.META_APP_SECRET).update(data).digest("hex");
  const api = whatsapp(env, async (url, opts) => {
    if (url === env.UPSTASH_REDIS_REST_URL) {
      const [cmd, key, value, ...args] = JSON.parse(opts.body);
      let result;
      if (cmd === "SET") {
        if (key.includes(":event:")) assert.deepEqual(args, ["EX", 604800, "NX"]);
        db.set(key, value);
        result = "OK";
      } else if (cmd === "EXISTS") result = Number(db.has(key));
      else if (cmd === "DEL") result = Number(db.delete(key));
      else if (cmd === "GET") result = db.get(key) ?? null;
      return Response.json({ result });
    }
    calls.push(new URL(url).pathname);
    if (url.endsWith("/system_user_access_tokens")) {
      assert.equal(opts.headers.Authorization, "Bearer system");
      assert.equal(opts.body.get("fetch_only"), "true");
      assert.equal(opts.body.get("appsecret_proof"), sign("system"));
    } else if (url.endsWith("/oauth/access_token")) {
      assert.equal(opts.body.get("code"), "single-use");
    } else {
      assert.equal(opts.headers.Authorization, "Bearer client-token");
      if (url.endsWith("/456/subscribed_apps")) return Response.json({success: state.success});
      return Response.json({ id: "456", owner_business_info: { id: state.owner } });
    }
    return Response.json({ access_token: "client-token" });
  });
  const base = "https://example.org/";
  state.verify = token => api.webhook(new Request(base + "?hub.mode=subscribe&hub.challenge=42&hub.verify_token=" + token));
  state.exchange = (data, auth = env.WA_EXCHANGE_SECRET) => api.exchange(new Request(base, {
    method: "POST", headers: { authorization: "Bearer " + auth }, body: JSON.stringify(data),
  }));
  state.event = (event, owner = "123", valid = true) => {
    const change = event ? { field: "account_update", value: { event,
      waba_info: { waba_id: "456", owner_business_id: owner } } }
      : { field: "messages", value: { messages: [{ text: { body: "private-text" } }] } };
    const body = JSON.stringify({ object: "whatsapp_business_account", entry: [{ id: "456", changes: [change] }] });
    return api.webhook(new Request(base, { method: "POST", body,
      headers: { "x-hub-signature-256": "sha256=" + sign(valid ? body : "bad") } }));
  };
  return state;
}

test("verification and signature fail closed", async () => {
  const f = fixture();
  assert.equal(await (await f.verify("verify")).text(), "42");
  assert.equal((await f.verify("wrong")).status, 403);
  assert.equal((await f.event("PARTNER_ADDED", "123", false)).status, 403);
  await f.event("PARTNER_ADDED", "999");
  await f.event();
  assert.equal(f.db.size + f.calls.length, 0);
  delete f.env.META_SYSTEM_USER_TOKEN;
  assert.equal((await f.verify("verify")).status, 503);
});

test("hosted signup, encrypted inbox, duplicate delivery and disconnect", async () => {
  const f = fixture();
  assert.equal((await f.event("PARTNER_ADDED")).status, 200);
  await f.event("PARTNER_ADDED");
  assert.equal(f.calls.length, 3);
  assert.match(f.calls[0], /123\/system_user_access_tokens$/);
  assert.match(f.calls[2], /456\/subscribed_apps$/);
  assert.equal((await f.event()).status, 200);
  await f.event();
  assert.equal(f.db.size, 3);
  assert.doesNotMatch(JSON.stringify([...f.db]), /private-text|client-token/);
  await f.event("PARTNER_REMOVED");
  assert.ok([...f.db.keys()].every(key => !key.endsWith(":token")));
});

test("backend code exchange checks auth and ownership", async () => {
  const f = fixture(), data = { waba_id: "456", code: "single-use" };
  assert.equal((await f.exchange(data, "wrong")).status, 403);
  assert.equal((await f.exchange({})).status, 400);
  assert.equal(f.calls.length, 0);
  f.owner = "999";
  assert.equal((await f.exchange(data)).status, 502);
  assert.equal(f.db.size, 0);
});

test("retry subscription without reusing a consumed code", async () => {
  const f = fixture();
  f.success = false;
  assert.equal((await f.exchange({ waba_id: "456", code: "single-use" })).status, 502);
  f.success = true;
  const retry = { waba_id: "456", retry_subscription: true };
  assert.equal(await (await f.exchange(retry)).text(), "Connected");
  assert.equal(f.calls.filter(path => path.endsWith("/oauth/access_token")).length, 1);
  f.db.set([...f.db.keys()][0], "tampered");
  assert.equal((await f.exchange(retry)).status, 502);
});
