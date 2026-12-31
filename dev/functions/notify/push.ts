// Web Push: message encryption (RFC 8291, aes128gcm) and sender signature (VAPID, RFC 8292), with the platform's own crypto.
const enc = new TextEncoder();
export const url64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const un64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), len * 8));
const EC = { name: "ECDH", namedCurve: "P-256" };
export const seal = async (text: string, p256dh: string, auth: string, fixed?: { salt: Uint8Array; keys: CryptoKeyPair }) => {
  const ua = un64(p256dh), salt = fixed?.salt || crypto.getRandomValues(new Uint8Array(16));
  const k = fixed?.keys || await crypto.subtle.generateKey(EC, true, ["deriveBits"]) as CryptoKeyPair, as = new Uint8Array(await crypto.subtle.exportKey("raw", k.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, EC, false, []) }, k.privateKey, 256));
  const ikm = await hkdf(un64(auth), shared, cat(enc.encode("WebPush: info\0"), ua, as), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, as.length]), as, body);
};
export type Keys = { pub: string; priv: JsonWebKey };
export const newKeys = async (): Promise<Keys> => { const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair; return { pub: url64(await crypto.subtle.exportKey("raw", k.publicKey)), priv: await crypto.subtle.exportKey("jwk", k.privateKey) }; };
const APP = "https://akuavielv.github.io/ultimate_app/";
export const vapid = async (endpoint: string, k: Keys) => {
  const t = url64(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + url64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP })));
  const key = await crypto.subtle.importKey("jwk", k.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return `vapid t=${t}.${url64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(t)))}, k=${k.pub}`;
};
export type Sub = { endpoint: string; p256dh: string; auth: string };
export const HOSTS = /^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;
/** "ok", "gone" (the device no longer accepts them) or "fail" */
export const send = async (s: Sub, msg: unknown, k: Keys, f: typeof fetch, ttl = 3600): Promise<"ok" | "gone" | "fail"> => {
  if (!HOSTS.test(s.endpoint)) return "gone";
  const body = await seal(JSON.stringify(msg), s.p256dh, s.auth);
  for (let i = 0; i < 3; i++) {
    try {
      const r = await f(s.endpoint, { method: "POST", redirect: "error", headers: { Authorization: await vapid(s.endpoint, k), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttl), Urgency: "high" }, body, signal: AbortSignal.timeout(8000) });
      await r.body?.cancel(); if (r.ok) return "ok"; if (r.status === 404 || r.status === 410) return "gone"; if (r.status < 500 && r.status !== 429) { console.error("push", new URL(s.endpoint).host, r.status); return "fail"; }
    } catch { /* again */ }
    await new Promise((q) => setTimeout(q, 700 * (i + 1)));
  }
  return "fail";
};
