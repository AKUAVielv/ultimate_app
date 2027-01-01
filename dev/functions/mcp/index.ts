import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { changer, claims, handle, type Row } from "./core.ts";
import { calendar } from "./gcal.ts";
import { local } from "./time.js";
const env = (k: string) => Deno.env.get(k) || "";
let service = env("SUPABASE_SERVICE_ROLE_KEY");
if (!service) { try { service = (Object.values(JSON.parse(env("SUPABASE_SECRET_KEYS")))[0] as string) || ""; } catch { /* none */ } }
const base = env("SUPABASE_URL").replace(/\/+$/, ""), db = createClient(base, service, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
Deno.serve(async (req) => {
  try {
    return await handle(req, {
      url: base + "/functions/v1/mcp", issuer: base + "/auth/v1",
      // only tokens made for an approved assistant (they carry client_id), and only while that approval stands
      user: async (jwt) => { if (!jwt) return null; const { data, error } = await db.auth.getUser(jwt); return error || !data.user || !claims(jwt).client_id ? null : data.user.id; },
      ctx: async (u) => {
        const q = () => db.from("docs").select("id,data").eq("user_id", u);
        const docs = async (ids?: string[]) => { const D: Record<string, any> = {}; if (ids) { for (const r of (ok(await q().in("id", ids)) || []) as any[]) D[r.id] = r.data; return D; } for (let i = 0;; i += 500) { const r = (ok(await q().not("id", "like", "rmap_*").order("id").range(i, i + 499)) || []) as any[]; for (const x of r) D[x.id] = x.data; if (r.length < 500) return D; } };
        const get = async (id: string) => ok(await db.from("docs").select("data,updated_at").eq("user_id", u).eq("id", id).maybeSingle()) as Row;
        const put = async (id: string, data: any, old: string | null) => { if (old === null) { const r = await db.from("docs").insert({ user_id: u, id, data }); if (r.error && r.error.code !== "23505") throw r.error; return !r.error; } return (ok(await db.from("docs").update({ data }).eq("user_id", u).eq("id", id).eq("updated_at", old).select("id")) || []).length > 0; };
        const [M, g] = await Promise.all([db.from("docs").select("tz:data->>tz").eq("user_id", u).eq("id", "meta").maybeSingle(), db.from("google_tokens").select("refresh").eq("user_id", u).maybeSingle()]);
        const tz = (ok(M) as any)?.tz || "Europe/Madrid", row = ok(g) as { refresh: string } | null, id = env("GOOGLE_CLIENT_ID").trim(), secret = env("GOOGLE_CLIENT_SECRET").trim();
        return { at: local(tz), docs, change: changer(get, put), cal: row && id && secret ? calendar(row.refresh, u, tz, { id, secret, fetch }) : null };
      },
    });
  } catch (e) { console.error("mcp", (e as Error)?.message || "error"); return new Response(JSON.stringify({ error: "server" }), { status: 500, headers: { "Content-Type": "application/json" } }); }
});
