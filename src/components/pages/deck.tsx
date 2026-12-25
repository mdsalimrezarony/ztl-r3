"use client";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { HaatScale } from "@/components/scale";
export interface Slide { title: string; bg?: "dark" | "sun" | "mist" | "white"; body: React.ReactNode; src?: React.ReactNode }
const BG = { dark: "bg-brinjal text-white", sun: "jute text-brinjal", mist: "bg-mist", white: "bg-white" };
export function Deck({ name, slides }: { name: string; slides: Slide[] }) {
  const { L, n } = useApp(); const [i, setI] = useState(0); const last = slides.length - 1;
  const go = useCallback((k: number) => { const j = Math.max(0, Math.min(last, k)); setI(j); history.replaceState(null, "", "#" + (j + 1)); }, [last]);
  useEffect(() => { const h = parseInt(location.hash.slice(1)); if (h >= 1 && h <= last + 1) setI(h - 1); }, [last]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (["ArrowRight", "PageDown"].includes(e.key)) go(i + 1); else if (["ArrowLeft", "PageUp"].includes(e.key)) go(i - 1); else if (e.key === "Home") go(0); else if (e.key === "End") go(last); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [i, go, last]);
  const s = slides[i], Tt = i === 0 ? "h1" : "h2";
  return (
    <section aria-roledescription="slide deck" aria-label={name} className={`flex min-h-[calc(100dvh-60px)] flex-1 flex-col ${BG[s.bg ?? "mist"]}`}>
      {i > 0 && <h1 className="sr-only">{name}</h1>}
      <div key={i} className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-8 sm:px-10" aria-live="polite"><Tt className="max-w-4xl text-[clamp(1.9rem,4.6vw,3.5rem)]">{s.title}</Tt><div className="mt-6 text-[clamp(1.05rem,1.8vw,1.4rem)] leading-relaxed">{s.body}</div>{s.src && <p className="mt-7 text-[15px] opacity-80">{s.src}</p>}</div>
      <nav aria-label={L("Slides", "স্লাইড")} className="noprint sticky bottom-0 border-t border-brinjal/20 bg-white text-ink"><div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2"><button onClick={() => go(i - 1)} disabled={i === 0} className="min-h-11 rounded-lg border border-brinjal/40 px-4 font-semibold disabled:opacity-40">← {L("Previous", "আগে")}</button><div className="hidden flex-1 gap-1 sm:flex">{slides.map((x, j) => <button key={j} aria-label={`${j + 1}. ${x.title}`} aria-current={i === j ? "true" : undefined} onClick={() => go(j)} className="grid h-11 flex-1 items-center"><span className={`block h-1.5 rounded ${j <= i ? "bg-brinjal" : "bg-line"}`} /></button>)}</div><span className="tnum flex-1 text-center sm:flex-none">{n(i + 1)} / {n(last + 1)}</span><button onClick={() => go(i + 1)} disabled={i === last} className="min-h-11 rounded-lg bg-brinjal px-4 font-semibold text-white disabled:opacity-40">{L("Next", "পরে")} →</button></div></nav>
    </section>
  );
}
export const Ln = ({ h, children }: { h: string; children: React.ReactNode }) => <a className="underline" href={h} target={h.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{children}</a>;
export const Two = ({ a, b }: { a: React.ReactNode; b: React.ReactNode }) => <div className="grid items-center gap-8 md:grid-cols-2"><div>{a}</div><div>{b}</div></div>;
export const Big = ({ v, t }: { v: string; t: string }) => <div className="border-t-4 border-current pt-2"><p className="head text-[clamp(2.4rem,6vw,4.6rem)] leading-none">{v}</p><p className="mt-2">{t}</p></div>;
export const List = ({ x }: { x: string[] }) => <ul className="space-y-3">{x.map((i) => <li key={i} className="border-l-4 border-mustard pl-4">{i}</li>)}</ul>;
export const Scale = () => <HaatScale left={{ label: "Do nothing", v: 29320 }} right={{ label: "Scent traps plus hand picking", v: 45270 }} caption="Brinjal borer, 20 decimal, demo numbers" />;
export const Flow = ({ x }: { x: [string, string][] }) => <ol className="grid gap-4 md:grid-flow-col md:auto-cols-fr">{x.map(([a, b], i) => <li key={a} className="border-t-4 border-mustard pt-3"><span className="head text-2xl">{i + 1}. {a}</span><span className="mt-1 block">{b}</span></li>)}</ol>;
export const Tb = ({ head, rows }: { head: string[]; rows: string[][] }) => <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-[0.9em]"><thead><tr className="border-b-2 border-current">{head.map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-current/25 align-top">{r.map((c, i) => <td key={i} className={`p-2 ${i ? "" : "font-bold"}`}>{c}</td>)}</tr>)}</tbody></table></div>;
