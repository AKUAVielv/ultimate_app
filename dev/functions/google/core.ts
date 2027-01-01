// Google connection. The refresh token never leaves the server: the app only gets access tokens that last an hour.
export const APP = "https://akuavielv.github.io/ultimate_app/";
export const SCOPES = "openid email https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly";
// Only when the person turns on prices: access to the files this app creates itself, nothing else in their Drive.
export const PRICES = "https://www.googleapis.com/auth/drive.file";
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const url64 = (b: Uint8Array) => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const key = async (secret: string) => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("ua-google:" + secret)), "AES-GCM", false, ["encrypt", "decrypt"]);
export const seal = async (t: string, secret: string, who: string) => { const iv = rnd(12); return b64(iv) + "." + b64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(who) }, await key(secret), enc.encode(t)))); };
export const open = async (t: string, secret: string, who: string) => { const [iv, c] = t.split("."); return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv), additionalData: enc.encode(who) }, await key(secret), unb64(c))); };

export type Deps = {
  id: string; secret: string; fetch: typeof fetch;
  user: (jwt: string) => Promise<string | null>;
  putState: (r: { state: string; user_id: string; verifier: string }) => Promise<void>;
  takeState: (state: string, user: string) => Promise<{ verifier: string; created_at: string } | null>;
  getRow: (user: string) => Promise<{ refresh: string; email: string } | null>;
  putRow: (r: { user_id: string; refresh: string; email: string }) => Promise<void>;
  delRow: (user: string) => Promise<void>;
};
const CORS = { "Access-Control-Allow-Origin": new URL(APP).origin, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Cache-Control": "no-store" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

export const handle = async (req: Request, d: Deps): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const user = await d.user((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!user) return out({ error: "signed_out" }, 401);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* empty */ }
  if (b.action === "disconnect") {
    const r = await d.getRow(user);
    if (r) { try { const t = await open(r.refresh, d.secret, user); await d.fetch("https://oauth2.googleapis.com/revoke", { method: "POST", body: new URLSearchParams({ token: t }) }); } catch { /* removed here anyway */ } await d.delRow(user); }
    return out({ connected: false });
  }
  if (!d.id || !d.secret) return out({ connected: false, error: "not_configured" });
  const token = (p: Record<string, string>) => d.fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: d.id, client_secret: d.secret, ...p }) });

  if (b.action === "start") {
    const state = "g." + url64(rnd(32)), verifier = url64(rnd(48));
    await d.putState({ state, user_id: user, verifier });
    const challenge = url64(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(verifier))));
    return out({ url: "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: d.id, redirect_uri: APP, response_type: "code", scope: SCOPES + (b.prices ? " " + PRICES : ""), access_type: "offline", prompt: "consent", include_granted_scopes: "true", state, code_challenge: challenge, code_challenge_method: "S256" }) });
  }
  if (b.action === "finish") {
    const s = typeof b.state === "string" && typeof b.code === "string" ? await d.takeState(b.state, user) : null;
    if (!s || Date.now() - Date.parse(s.created_at) > 15 * 60e3) return out({ connected: false, error: "expired" });
    const r = await token({ grant_type: "authorization_code", code: String(b.code), redirect_uri: APP, code_verifier: s.verifier }), j = await r.json();
    if (!r.ok || !j.refresh_token) return out({ connected: false, error: "google" });
    if (!String(j.scope || "").includes("auth/calendar.events")) return out({ connected: false, error: "scope" });
    let email = "";
    try { email = JSON.parse(dec.decode(unb64(String(j.id_token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))).email || ""; } catch { /* only for showing */ }
    await d.putRow({ user_id: user, refresh: await seal(j.refresh_token, d.secret, user), email });
    return out({ connected: true, email, prices: String(j.scope || "").includes(PRICES), token: j.access_token, expires: Number(j.expires_in) || 3600 });
  }
  if (b.action === "token") {
    const row = await d.getRow(user);
    if (!row) return out({ connected: false });
    let t = "";
    try { t = await open(row.refresh, d.secret, user); } catch { return out({ connected: false, again: true, email: row.email }); }
    const r = await token({ grant_type: "refresh_token", refresh_token: t }), j = await r.json().catch(() => ({}));
    if (r.ok && j.access_token) return out({ connected: true, email: row.email, prices: String(j.scope || "").includes(PRICES), token: j.access_token, expires: Number(j.expires_in) || 3600 });
    if (j.error === "invalid_grant") return out({ connected: false, again: true, email: row.email });
    return out({ error: "google" }, 502);
  }
  return out({ error: "action" }, 400);
};
