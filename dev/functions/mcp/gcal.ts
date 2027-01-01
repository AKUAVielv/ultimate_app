// The person's Google Calendar, kept in step with the same rules as the app.
import { open } from "./google.ts";
import { today } from "./gday.ts";
type Any = Record<string, any>;
const pad = (n: number) => String(n).padStart(2, "0"), next = (k: string) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const plus = (t: string) => { const m = Math.min(1439, +t.slice(0, 2) * 60 + +t.slice(3) + 60); return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
export const calendar = (sealed: string, user: string, tz: string, d: { id: string; secret: string; fetch: typeof fetch }) => {
  let tok: Promise<string> | null = null;
  const token = () => tok ||= (async () => { const t = await open(sealed, d.secret, user), r = await d.fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: d.id, client_secret: d.secret, grant_type: "refresh_token", refresh_token: t }), signal: AbortSignal.timeout(8000) }), a = (await r.json().catch(() => ({}))).access_token; if (!a) throw Error("google"); return a; })();
  const api = async (method: string, id = "", body?: Any): Promise<Any> => {
    const r = await d.fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events" + (id ? "/" + encodeURIComponent(id) : "") + "?sendUpdates=all", { method, headers: { Authorization: "Bearer " + await token(), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(8000) });
    if (r.ok) return r.status === 204 ? {} : r.json(); const j = await r.text();
    if (method === "DELETE" && (r.status === 404 || r.status === 410)) return {};
    const o = body?.reminders?.overrides; if (r.status === 400 && o?.some((x: Any) => x.minutes < 0)) { const k = o.filter((x: Any) => x.minutes >= 0); return api(method, id, { ...body, reminders: k.length ? { useDefault: false, overrides: k } : { useDefault: true } }); }
    throw Object.assign(Error("google " + r.status), { status: r.status, j: j.slice(0, 200) });
  };
  const rems = (M: Any) => Array.isArray(M.reminds) ? M.reminds : [M.remind ?? 30, M.remind2 ?? 120].filter((v) => v !== "" && v != null).map(Number), over = (L: number[]) => ({ useDefault: false, overrides: [...new Set(L)].slice(0, 5).map((minutes) => ({ method: "popup", minutes })) });
  return {
    day: (k: string, M: Any, linked: Set<string>) => today(sealed, user, k, tz, M, linked, d),
    del: (id: string) => api("DELETE", id),
    push: async (k: string, t: Any, M: Any): Promise<string> => {
      const all = !t.time, end = t.end && t.end > t.time ? t.end : all ? "" : plus(t.time), upd = !!t.gid, none = upd ? { date: null, dateTime: null, timeZone: null } : {};
      const body = { summary: t.t, description: t.notes || "", start: all ? { ...none, date: k } : { ...none, dateTime: `${k}T${t.time}:00`, timeZone: tz }, end: all ? { ...none, date: next(k) } : { ...none, dateTime: `${k}T${end}:00`, timeZone: tz }, reminders: over(all ? [-540] : rems(M)) };
      if (upd) try { await api("PATCH", t.gid, body); return t.gid; } catch (e) { if (![404, 410].includes((e as Any).status)) throw e; return ""; }
      return (await api("POST", "", body)).id || "";
    },
    bday: async (b: Any, M: Any): Promise<string> => {
      const y = b.y || new Date().getUTCFullYear(), k = new Date(Date.UTC(y, +b.md.slice(0, 2) - 1, +b.md.slice(3))).toISOString().slice(0, 10), R = Array.isArray(M.bdRems) ? M.bdRems : [{ d: 0, t: "09:00" }, { d: 0, t: "10:00" }];
      return (await api("POST", "", { summary: "Cumpleaños " + b.name, description: "", start: { date: k }, end: { date: next(k) }, recurrence: ["RRULE:FREQ=YEARLY"], transparency: "transparent", reminders: over(R.map((r: Any) => { const [h, m] = String(r.t || "09:00").split(":").map(Number); return (+r.d || 0) * 1440 - ((h || 0) * 60 + (m || 0)); })) })).id || "";
    },
  };
};
