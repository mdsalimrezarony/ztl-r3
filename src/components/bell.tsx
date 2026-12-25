"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";

export function Bell() {
  const { s, L, X, n, day, markRead } = useApp();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = s.notes.filter((q) => q.role === s.role && (!q.userId || q.userId === s.userId));
  const un = list.filter((q) => !q.read).length;
  useEffect(() => {
    const c = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", c); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", c); document.removeEventListener("keydown", k); };
  }, []);
  return (
    <div ref={box}>
      <button aria-expanded={open} aria-label={L(`Notifications, ${un} new`, `খবর, নতুন ${n(un)}টি`)} onClick={() => setOpen(!open)} className="relative grid min-h-11 min-w-11 place-items-center rounded-md hover:bg-white/10">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M6 10a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0" /></svg>
        {un > 0 && <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-mustard px-1 text-center text-[13px] font-bold leading-5 text-brinjal">{n(un)}</span>}
      </button>
      {open && (
        <div className="absolute right-2 top-full z-50 w-[min(24rem,calc(100vw-1rem))] rounded-b-lg border border-line bg-white text-ink shadow-xl">
          <div className="flex items-center justify-between border-b border-line py-1 pl-4 pr-2"><p className="head text-lg">{L("News for you", "আপনার খবর")}</p><button className="min-h-11 px-2 text-[15px] font-semibold text-brinjal underline" onClick={() => markRead(s.role, s.userId)}>{L("Mark all read", "সব পড়া হয়েছে")}</button></div>
          <ul className="max-h-[60dvh] overflow-auto">
            {!list.length && <li className="p-4 text-soft">{L("No news yet. Answers from the officer will show here.", "এখনও খবর নেই। কর্মকর্তার উত্তর এখানে আসবে।")}</li>}
            {list.slice(0, 20).map((q) => <li key={q.id}><Link href={q.href} onClick={() => setOpen(false)} className={`block border-b border-line px-4 py-2.5 no-underline hover:bg-mist ${q.read ? "" : "border-l-4 border-l-mustard font-semibold"}`}>{X(q.t)}<span className="block text-[14px] font-normal text-soft">{day(q.at, true)}</span></Link></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
