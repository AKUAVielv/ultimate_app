import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { handle, type Link } from "./core.ts";
import { changer, type Row } from "../mcp/core.ts";
const env = (k: string) => Deno.env.get(k) || "";
let service = env("SUPABASE_SERVICE_ROLE_KEY");
if (!service) { try { service = (Object.values(JSON.parse(env("SUPABASE_SECRET_KEYS")))[0] as string) || ""; } catch { /* none */ } }
const db = createClient(env("SUPABASE_URL"), service, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
const change = (u: string) => changer(
  async (id) => ok(await db.from("docs").select("data,updated_at").eq("user_id", u).eq("id", id).maybeSingle()) as Row,
  async (id, data, old) => { if (old === null) { const r = await db.from("docs").insert({ user_id: u, id, data }); if (r.error && r.error.code !== "23505") throw r.error; return !r.error; } return (ok(await db.from("docs").update({ data }).eq("user_id", u).eq("id", id).eq("updated_at", old).select("id")) || []).length > 0; });
Deno.serve(async (req) => {
  try {
    return await handle(req, {
      link: async (h) => ok(await db.from("step_links").select("user_id,created_at").eq("hash", h).maybeSingle()) as Link | null,
      seen: async (u) => { ok(await db.from("step_links").update({ seen_at: new Date().toISOString() }).eq("user_id", u)); },
      tz: async (u) => (ok(await db.from("docs").select("tz:data->>tz").eq("user_id", u).eq("id", "meta").maybeSingle()) as any)?.tz || "Europe/Madrid",
      docs: async (u, ids) => Object.fromEntries(((ok(await db.from("docs").select("id,data").eq("user_id", u).in("id", ids)) || []) as any[]).map((r) => [r.id, r.data])),
      change: (u, id, f) => change(u)(id, f),
    });
  } catch (e) { console.error("steps", (e as Error)?.message || "error"); return new Response(JSON.stringify({ error: "server" }), { status: 500, headers: { "Content-Type": "application/json" } }); }
});
