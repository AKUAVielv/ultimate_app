// The phone's helper app posts here: /functions/v1/steps/<the person's private address>. Only daily step totals are used; everything else in the message is ignored and never stored.
import { plusDay, save, totals } from "./save.js";
import { local } from "../mcp/time.js";
type Doc = Record<string, any>;
export type Link = { user_id: string; created_at: string };
export type Deps = {
  link: (hash: string) => Promise<Link | null>; seen: (user: string) => Promise<void>; tz: (user: string) => Promise<string>;
  docs: (user: string, ids: string[]) => Promise<Doc>; change: (user: string, id: string, f: (d: any) => any) => Promise<any>; now?: () => Date;
};
const MAX = 8e6, out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
export const hash = async (t: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const handle = async (req: Request, d: Deps): Promise<Response> => {
  const key = new URL(req.url).pathname.split("/").filter(Boolean).pop() || "";
  const l = /^[A-Za-z0-9_-]{43}$/.test(key) ? await d.link(await hash(key)) : null;
  if (!l) return out({ error: "address" }, 401);
  if (req.method !== "POST") return out({ error: "method" }, 405);
  if (+(req.headers.get("content-length") || 0) > MAX) return out({ error: "too_large" }, 413);
  const raw = await req.text(); if (raw.length > MAX) return out({ error: "too_large" }, 413);
  let b: Doc; try { b = JSON.parse(raw); } catch { return out({ error: "json" }, 400); }
  const now = d.now ? d.now() : new Date(), tz = await d.tz(l.user_id), at = local(tz, now);
  // the phone's own date can be a day ahead when travelling
  const T = totals(b, local(tz, new Date(l.created_at)).k, plusDay(at.k, 1));
  const days = await save(T, { docs: (ids: string[]) => d.docs(l.user_id, ids), change: (id: string, f: (x: any) => any) => d.change(l.user_id, id, f) }, at);
  await d.seen(l.user_id);
  return out({ ok: true, days: days.length });
};
