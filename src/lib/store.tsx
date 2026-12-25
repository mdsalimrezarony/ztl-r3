"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Lang, Role, State, T } from "./types";
import { enter, KEY, parse, type Out } from "./core";
import { num as fnum, tk as ftk } from "./agents";
import { seed } from "./seed";

const INITIAL = seed();
export interface Toast { id: number; ok: boolean; msg: T; undo?: () => void }
interface Ctx {
  s: State; ready: boolean; broken: boolean; lang: Lang; setLang: (l: Lang) => void;
  L: (en: string, bn: string) => string; X: (t: T) => string; n: (v: number) => string; tk: (v: number) => string; day: (iso: string, time?: boolean) => string;
  act: (f: (s: State, now: string) => Out, undo?: (s: State, now: string) => Out, quiet?: boolean) => Out;
  reset: () => void; markRead: (role: Role, uid: string) => void; toasts: Toast[]; close: (id: number) => void; now: string;
}
const C = createContext<Ctx | null>(null);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MONB = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [now, setNow] = useState("2026-12-25T03:00:00.000Z");
  const ref = useRef(s);
  const save = (x: State) => { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* storage full or blocked: the app keeps working in memory */ } };
  const put = useCallback((x: State) => { ref.current = x; setS(x); save(x); }, []);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(KEY); } catch { /* blocked */ }
    const p = parse(raw);
    if (p.state) { ref.current = p.state; setS(p.state); }
    else if (p.broken) { setBroken(true); save(ref.current); }
    setNow(new Date().toISOString()); setReady(true);
    const sync = (e: StorageEvent) => { if (e.key !== KEY) return; const q = parse(e.newValue); if (q.state) { ref.current = q.state; setS(q.state); } };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const close = useCallback((id: number) => setToasts((x) => x.filter((q) => q.id !== id)), []);
  const push = useCallback((x: Omit<Toast, "id">) => { const id = Date.now() + Math.random(); setToasts((q) => [...q.slice(-1), { ...x, id }]); setTimeout(() => close(id), x.undo ? 9000 : 6000); }, [close]);

  const act: Ctx["act"] = useCallback((f, undo, quiet) => {
    const at = new Date().toISOString(), o = f(ref.current, at);
    if (o.s !== ref.current) put(o.s);
    if (!quiet && o.msg.en) push({ ok: o.ok, msg: o.msg, undo: o.ok && undo ? () => { const u = undo(ref.current, new Date().toISOString()); if (u.s !== ref.current) put(u.s); push({ ok: u.ok, msg: u.msg }); } : undefined });
    return o;
  }, [put, push]);

  const value = useMemo<Ctx>(() => {
    const lang = s.lang;
    return {
      s, ready, broken, lang, now, toasts, close, act,
      setLang: (l) => put({ ...ref.current, lang: l }),
      L: (en, bn) => (lang === "bn" ? bn : en), X: (t) => t[lang], n: (v) => fnum(v, lang), tk: (v) => ftk(v)[lang],
      day: (iso, time) => { const d = new Date(new Date(iso).getTime() + 6 * 36e5), dd = d.getUTCDate(), h = `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, "0")}`; const o = lang === "bn" ? `${dd} ${MONB[d.getUTCMonth()]}${time ? ", " + h : ""}` : `${dd} ${MON[d.getUTCMonth()]}${time ? ", " + h : ""}`; return lang === "bn" ? o.replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]) : o; },
      reset: () => { const x = { ...seed(), lang }; put(x); setBroken(false); push({ ok: true, msg: { en: "Demo data is back to the start.", bn: "ডেমো তথ্য আবার শুরুর অবস্থায়।" } }); },
      markRead: (role, uid) => { const c = structuredClone(ref.current); c.notes.forEach((q) => { if (q.role === role && (!q.userId || q.userId === uid)) q.read = true; }); put(c); },
    };
  }, [s, ready, broken, now, toasts, close, act, put, push]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useApp() { const c = useContext(C); if (!c) throw new Error("useApp outside provider"); return c; }
/** Opening a desk by URL puts the visitor in that demo role at once. */
export function useRole(role: Role) {
  const { ready, act, s } = useApp();
  useEffect(() => { if (ready && s.role !== role) act((x, now) => enter(x, role, now), undefined, true); }, [ready, role, act, s.role]);
}
export function download(name: string, body: string, type: string) {
  const u = URL.createObjectURL(new Blob([body], { type })), a = document.createElement("a");
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
}
