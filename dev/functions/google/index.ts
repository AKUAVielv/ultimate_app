import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { handle } from "./core.ts";
// an assistant such as Claude signs in with a token that carries client_id: this function is only for the app itself
const assistant = (jwt: string) => { try { return !!JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).client_id; } catch { return true; } };
const env = (k: string) => Deno.env.get(k) || "";
let service = env("SUPABASE_SERVICE_ROLE_KEY");
if (!service) { try { service = (Object.values(JSON.parse(env("SUPABASE_SECRET_KEYS")))[0] as string) || ""; } catch { /* none */ } }
const db = createClient(env("SUPABASE_URL"), service, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
Deno.serve(async (req) => {
  try {
    return await handle(req, {
      id: env("GOOGLE_CLIENT_ID").trim(), secret: env("GOOGLE_CLIENT_SECRET").trim(), fetch,
      user: async (jwt) => { if (!jwt) return null; const { data, error } = await db.auth.getUser(jwt); return error || assistant(jwt) ? null : data.user?.id || null; },
      putState: async (r) => { await db.from("google_states").delete().lt("created_at", new Date(Date.now() - 36e5).toISOString()); ok(await db.from("google_states").insert(r)); },
      takeState: async (state, user) => ok(await db.from("google_states").delete().eq("state", state).eq("user_id", user).select("verifier,created_at").maybeSingle()),
      getRow: async (user) => ok(await db.from("google_tokens").select("refresh,email").eq("user_id", user).maybeSingle()),
      putRow: async (r) => { ok(await db.from("google_tokens").upsert(r)); },
      delRow: async (user) => { ok(await db.from("google_tokens").delete().eq("user_id", user)); },
    });
  } catch (e) { console.error("google", (e as Error)?.message || "error"); return new Response(JSON.stringify({ error: "server" }), { status: 500, headers: { "Access-Control-Allow-Origin": "https://akuavielv.github.io", "Content-Type": "application/json" } }); }
});
