// Today's Google events for the morning summary, with the same choices as the app: calendars shown, events hidden or changed, no repeats.
import { open } from "./google.ts";
type Any = Record<string, any>;
const bdT = (x: string) => /^(cumplea[ñn]os|birthday)\b/i.test(x) || /[’']s birthday$/i.test(x), bdN = (x: string) => x.replace(/^(cumplea[ñn]os( de)?|birthday)\s*/i, "").replace(/[’']s birthday$/i, "").trim() || x;
export const today = async (sealed: string, user: string, k: string, tz: string, meta: Any, linked: Set<string>, d: { id: string; secret: string; fetch: typeof fetch }) => {
  const g: Any[] = [], gb: string[] = []; if (!d.id || !d.secret) return { g, gb };
  const t = await open(sealed, d.secret, user), r = await d.fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: d.id, client_secret: d.secret, grant_type: "refresh_token", refresh_token: t }), signal: AbortSignal.timeout(8000) }), at = (await r.json().catch(() => ({}))).access_token;
  if (!at) return { g, gb };
  const [y, m, dd] = k.split("-").map(Number), a = Date.UTC(y, m - 1, dd), cals = ["", ...(meta.gcals || []).filter((c: Any) => c.on && !c.copy && !c.removed && !/#holiday@/.test(c.id)).map((c: Any) => c.id)].slice(0, 12);
  const day = (x: string) => new Date(x).toLocaleDateString("sv", { timeZone: tz }), hm = (x: string) => new Date(x).toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  await Promise.all(cals.map(async (c: string) => {
    const q = new URLSearchParams({ singleEvents: "true", orderBy: "startTime", maxResults: "100", timeMin: new Date(a - 14 * 36e5).toISOString(), timeMax: new Date(a + 38 * 36e5).toISOString() }); for (const x of ["default", "birthday"]) q.append("eventTypes", x);
    const s = await d.fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c || "primary")}/events?${q}`, { headers: { Authorization: "Bearer " + at }, signal: AbortSignal.timeout(8000) }); if (!s.ok) { await s.body?.cancel(); return; }
    for (const e of (await s.json()).items || []) {
      if (e.status === "cancelled" || !e.start || linked.has(e.id) || linked.has(e.recurringEventId)) continue;
      const o = (meta.evo || {})[(c || "p") + "|" + e.id]; if (o?.hide) continue;
      const on = e.start.date ? e.start.date <= k && k < (e.end?.date || e.start.date + "z") : day(e.start.dateTime) === k; if (!on) continue;
      const name = o?.t || e.summary || "";
      if (!c && (e.eventType === "birthday" || bdT(e.summary || ""))) gb.push(bdN(name)); else g.push({ t: name || "–", time: o?.time ?? (e.start.date ? "" : hm(e.start.dateTime)) });
    }
  }));
  return { g, gb };
};
