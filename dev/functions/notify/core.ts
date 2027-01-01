// Called every minute by the database's own clock (action "tick"), and by the app to get the public key or a test message.
import { begin, due, isDue, local, notice, remNote, remsAt, setOf, taskNote, tasksAt, testNote } from "./notice.js";
import { send, type Keys, type Sub } from "./push.ts";
export type Row = Sub & { user_id: string; tz: string; seen_at: string };
type Doc = Record<string, any>;
export type Deps = {
  fetch: typeof fetch; now?: () => Date;
  user: (jwt: string) => Promise<string | null>;
  cron: (key: string) => Promise<boolean>;
  keys: () => Promise<Keys>;
  subs: (user?: string) => Promise<Row[]>;
  gone: (endpoint: string) => Promise<void>;
  prefs: (users: string[]) => Promise<Record<string, { ntf?: Doc; lang?: string; logo?: string; rem?: Doc }>>;
  day: (user: string, k: string) => Promise<Doc | null>;
  docs: (user: string) => Promise<Doc>;
  claim: (user: string, kind: string, day: string) => Promise<boolean>;
  google: (user: string, k: string, tz: string, meta: Doc, linked: Set<string>) => Promise<{ g: Doc[]; gb: string[] }>;
};
const CORS = { "Access-Control-Allow-Origin": "https://akuavielv.github.io", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Cache-Control": "no-store" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const isES = (l?: string) => l === "es";
const give = async (d: Deps, L: Row[], msg: Doc, logo?: string) => { const k = await d.keys(); return Promise.all(L.map(async (s) => { const r = await send(s, { ...msg, i: logo || "" }, k, d.fetch); if (r === "gone") await d.gone(s.endpoint); return r; })); };

export const tick = async (d: Deps) => {
  const by: Record<string, Row[]> = {}; for (const s of await d.subs()) (by[s.user_id] ||= []).push(s);
  const users = Object.keys(by); if (!users.length) return 0;
  const P = await d.prefs(users); let sent = 0;
  for (const u of users) {
    try {
      const L = by[u].sort((a, b) => a.seen_at < b.seen_at ? 1 : -1).slice(0, 12), p = P[u] || {}, n = p.ntf || {}, tz = L[0].tz, at = local(tz, d.now ? d.now() : new Date()), o = { es: isES(p.lang), hide: !!n.hide };
      const kinds: string[] = []; for (const k of due(n, at.t)) if (await d.claim(u, k + "@" + setOf(n, k).t, at.k)) kinds.push(k);
      if (kinds.length) {
        const docs = await d.docs(u); let g = { g: [] as Doc[], gb: [] as string[] };
        if (kinds.some((k) => k === "m" || k === "d")) { const link = new Set<string>(); for (const id in docs) if (/^d\d/.test(id)) for (const t of docs[id]?.tasks || []) if (t.gid) link.add(t.gid); for (const b of docs.meta?.birthdays || []) if (b.gid) link.add(b.gid); try { g = await d.google(u, at.k, tz, docs.meta || {}, link); } catch { /* without Google's events */ } }
        // nothing waits between begin and the last notice: the rules keep one person's data at a time
        begin(docs, at); const N = kinds.map((k) => [k, notice(k, { ...o, ...g })] as const);
        for (const [k, m] of N) if (m) { await give(d, L, { ...m, k }, p.logo); sent++; }
      }
      if (setOf(n, "r").on) {
        const ids: string[] = []; for (const [id, t] of remsAt(p.rem, at.t)) if (await d.claim(u, "r:" + String(id).slice(0, 60) + "@" + t, at.k)) ids.push(id);
        if (ids.length) { const docs = await d.docs(u); begin(docs, at); const m = remNote(ids, o); if (m) { await give(d, L, { ...m, k: "r" + ids[0] }, p.logo); sent++; } }
      }
      if (setOf(n, "t").on) for (const x of tasksAt(await d.day(u, at.k), at.t)) if (isDue(x.time, at.t) && await d.claim(u, "t:" + String(x.id).slice(0, 60) + "@" + x.time, at.k)) { await give(d, L, { ...taskNote(x, o), k: "t" + x.id }, p.logo); sent++; }
    } catch (e) { console.error("notify", (e as Error)?.message || "error"); }
  }
  return sent;
};
export const handle = async (req: Request, d: Deps): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const ck = req.headers.get("x-ua-cron");
  if (ck) return await d.cron(ck) ? out({ sent: await tick(d) }) : out({ error: "signed_out" }, 401);
  const u = await d.user((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")); if (!u) return out({ error: "signed_out" }, 401);
  let b: Doc = {}; try { b = await req.json(); } catch { /* empty */ }
  if (b.action === "key") return out({ key: (await d.keys()).pub });
  if (b.action === "test") { const s = (await d.subs(u)).filter((x) => x.endpoint === b.endpoint); if (!s.length) return out({ error: "device" }); const p = (await d.prefs([u]))[u] || {}; return out({ result: (await give(d, s, { ...testNote(isES(p.lang)), k: "test" }, p.logo))[0] }); }
  return out({ error: "action" }, 400);
};
