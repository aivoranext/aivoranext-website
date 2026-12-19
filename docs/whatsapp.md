# WhatsApp onboarding

These Node routes serve one allowlisted customer business per deployment. They do not register numbers, configure billing, import chat history or send messages.

## Production setup

1. Use a dedicated non-evicting Upstash Redis database with restricted administrative access. Set the REST URL and read/write token in Vercel Production. Avoid shared preview credentials.
2. Set the remaining server variables in [.env.whatsapp.example](../.env.whatsapp.example) in Vercel. Use the AivoraNext app secret and its provider system user token. Confirm META_CLIENT_BUSINESS_ID from the customer's business portfolio before enabling signup. This is distinct from the app ID and WhatsApp business account (WABA) ID.
3. Generate independent META_VERIFY_TOKEN and WA_EXCHANGE_SECRET values with separate runs of `openssl rand -hex 32`. Generate WA_ENCRYPTION_KEY with `openssl rand -base64 32`. Back up the key securely. Changing it requires migrating existing ciphertext. Never use NEXT_PUBLIC variables or log request bodies, query strings or Authorization headers.
4. Deploy and set the WhatsApp callback to `https://www.aivoranext.com/api/whatsapp/webhook` using META_VERIFY_TOKEN. Verify and save. Subscribe to account_update and messages, plus smb_message_echoes for coexistence. Leave history disabled.
5. Test with an authorized sandbox business in an isolated environment before client onboarding. Confirm the actual Graph v27 response includes owner_business_info.id and the provider can retrieve the business token. Confirm the app subscription in Meta and check for one encrypted event per delivery retry. Monitor HTTP errors and database capacity.

## Flows

Meta-hosted signup uses the signed PARTNER_ADDED account update. The server retrieves the client token using the provider credential, verifies WABA ownership, encrypts the credential and subscribes the app. A partner removal or app uninstall event deletes the stored credential.

For website signup only, a trusted server must authenticate the operator and validate the signup session before forwarding JSON `{"waba_id":"…","code":"…"}` to POST /api/whatsapp/exchange with Authorization Bearer WA_EXCHANGE_SECRET. Never call it from a browser. Success returns Connected. If subscription failed after storage, retry with `{"waba_id":"…","retry_subscription":true}` under the same authentication. If no credential was stored, obtain a fresh signup code.

Redis keys use wa:<app>:<owner>:<waba> with a token or event:<digest> suffix. Values use AES-256-GCM with a 12-byte nonce, 16-byte tag and ciphertext encoded together in base64. The key name is authenticated. Metadata in key names remains visible to database operators. Tokens persist until removal or replacement. Events expire after seven days. This is an encrypted inbox only. No downstream consumer is configured. Identical retries share an event key, though concurrent deliveries can repeat subscription requests.

Run `node --test tests/whatsapp.test.mjs` for offline tests.
