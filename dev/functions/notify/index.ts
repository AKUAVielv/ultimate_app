import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { handle } from "./core.ts";
import { newKeys, type Keys } from "./push.ts";
import { today } from "./gday.ts";
// an assistant such as Claude signs in with a token that carries client_id: this function is only for the app itself
const assistant = (jwt: string) => { try { return !!JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).client_id; } catch { return true; } };
const env = (k: string) => Deno.env.get(k) || "";
let service = env("SUPABASE_SERVICE_ROLE_KEY");
if (!service) { try { service = (Object.values(JSON.parse(env("SUPABASE_SECRET_KEYS")))[0] as string) || ""; } catch { /* none */ } }
const db = createClient(env("SUPABASE_URL"), service, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
let keys: Keys | null = null;
Deno.serve(async (req) => {
  try {
    return await handle(req, {
      fetch,
      user: async (jwt) => { if (!jwt) return null; const { data, error } = await db.auth.getUser(jwt); return error || assistant(jwt) ? null : data.user?.id || null; },
      cron: async (k) => ok(await db.rpc("push_cron_ok", { k })) === true,
      keys: async () => {
        if (keys) return keys;
        const read = async () => ok(await db.from("push_keys").select("pub,priv").eq("id", 1).maybeSingle()) as Keys | null;
        keys = await read(); if (!keys) { ok(await db.from("push_keys").upsert({ id: 1, ...await newKeys() }, { onConflict: "id", ignoreDuplicates: true })); keys = await read(); }
        return keys!;
      },
      subs: async (u) => { let q = db.from("push_subs").select("*"); if (u) q = q.eq("user_id", u); return ok(await q.limit(500)) || []; },
      gone: async (e) => { ok(await db.from("push_subs").delete().eq("endpoint", e)); },
      prefs: async (us) => Object.fromEntries((ok(await db.from("docs").select("user_id,ntf:data->ntf,lang:data->>lang,logo:data->>logo,rem:data->rem").eq("id", "meta").in("user_id", us)) || []).map((r: any) => [r.user_id, r])),
      day: async (u, k) => (ok(await db.from("docs").select("data").eq("user_id", u).eq("id", "d" + k).maybeSingle()) as any)?.data || null,
      docs: async (u) => { const D: Record<string, any> = {}; for (let i = 0;; i += 500) { const r = ok(await db.from("docs").select("id,data").eq("user_id", u).or("id.in.(meta,runs,xutd),id.like.d2*,id.like.hist*").order("id").range(i, i + 499)) || []; for (const x of r as any[]) D[x.id] = x.data; if (r.length < 500) return D; } },
      claim: async (user_id, kind, day) => (ok(await db.from("push_log").upsert({ user_id, kind, day }, { onConflict: "user_id,kind,day", ignoreDuplicates: true }).select("kind")) || []).length > 0,
      google: async (u, k, tz, meta, linked) => { const row = ok(await db.from("google_tokens").select("refresh").eq("user_id", u).maybeSingle()) as { refresh: string } | null; return row ? today(row.refresh, u, k, tz, meta, linked, { id: env("GOOGLE_CLIENT_ID").trim(), secret: env("GOOGLE_CLIENT_SECRET").trim(), fetch }) : { g: [], gb: [] }; },
    });
  } catch (e) { console.error("notify", (e as Error)?.message || "error"); return new Response(JSON.stringify({ error: "server" }), { status: 500, headers: { "Access-Control-Allow-Origin": "https://akuavielv.github.io", "Content-Type": "application/json" } }); }
});
