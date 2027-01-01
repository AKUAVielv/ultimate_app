// MCP over plain HTTP: one JSON answer per request, nothing kept between requests.
import { GUIDE, run, Say, TOOLS } from "./tools.js";
type Doc = Record<string, any>;
export type Ctx = { at: { k: string; t: string }; docs: (ids?: string[]) => Promise<Doc>; change: (id: string, f: (d: any) => any) => Promise<any>; cal: Doc | null };
export type Deps = { url: string; issuer: string; user: (jwt: string) => Promise<string | null>; ctx: (user: string) => Promise<Ctx> };
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const H = { "Cache-Control": "no-store", "Content-Type": "application/json" };
const out = (o: unknown, status = 200, h: Record<string, string> = {}) => new Response(o === null ? null : JSON.stringify(o), { status, headers: { ...H, ...h } });
const err = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

const one = async (m: Doc, user: string, d: Deps) => {
  if (!m || m.jsonrpc !== "2.0" || typeof m.method !== "string") return err(m?.id, -32600, "Invalid request");
  if (m.id === undefined) return null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id: m.id, result }), p = m.params || {};
  switch (m.method) {
    case "initialize": return ok({ protocolVersion: VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: { name: "ultimate-app", title: "Ultimate App", version: "1.0.0" }, instructions: GUIDE });
    case "ping": return ok({});
    case "tools/list": return ok({ tools: TOOLS });
    case "tools/call": {
      const say = (text: string, isError = false) => ok({ content: [{ type: "text", text }], ...(isError ? { isError } : {}) });
      try { return say(JSON.stringify(await run(String(p.name || ""), p.arguments, await d.ctx(user)))); }
      catch (e) { if (e instanceof Say) return say(e.message, true); console.error("mcp", p.name, (e as Error)?.message || "error"); return say("The app couldn't do that right now. Try again in a moment.", true); }
    }
    default: return err(m.id, -32601, "Method not found");
  }
};
export const handle = async (req: Request, d: Deps): Promise<Response> => {
  const path = new URL(req.url).pathname, meta = d.url + "/.well-known/oauth-protected-resource";
  if (path.endsWith("/.well-known/oauth-protected-resource")) return out({ resource: d.url, authorization_servers: [d.issuer], scopes_supported: ["email"], bearer_methods_supported: ["header"], resource_name: "Ultimate App" }, 200, { "Access-Control-Allow-Origin": "*" });
  const user = await d.user((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!user) return out({ error: "invalid_token" }, 401, { "WWW-Authenticate": `Bearer resource_metadata="${meta}", scope="email"` });
  if (req.method !== "POST") return out({ error: "method" }, 405, { Allow: "POST" });
  const raw = await req.text(); if (raw.length > 1e6) return out(err(null, -32600, "Too large"), 413);
  let m: any; try { m = JSON.parse(raw); } catch { return out(err(null, -32700, "Parse error"), 400); }
  if (Array.isArray(m)) { if (!m.length || m.length > 20) return out(err(null, -32600, "Invalid request"), 400); const L = []; for (const x of m) { const r = await one(x, user, d); if (r) L.push(r); } return L.length ? out(L) : out(null, 202); }
  const r = await one(m, user, d); return r ? out(r) : out(null, 202);
};
/** What a signed token says about itself. Only after the server has checked the signature. */
export const claims = (jwt: string): Doc => { try { return JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return {}; } };
/** Saves on top of the newest version, trying again if the app saved in between. */
export type Row = { data: any; updated_at: string } | null;
export const changer = (get: (id: string) => Promise<Row>, put: (id: string, data: any, old: string | null) => Promise<boolean>) => async (id: string, f: (d: any) => any) => {
  for (let i = 0; i < 6; i++) { const r = await get(id), n = f(r ? structuredClone(r.data) : undefined); if (n === undefined) return r?.data; if (await put(id, n, r ? r.updated_at : null)) return n; }
  throw Error("busy");
};
