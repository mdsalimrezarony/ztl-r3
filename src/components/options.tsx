"use client";
import { useApp } from "@/lib/store";
import { kbRow } from "@/lib/kb";
import type { Need, Option, Result } from "@/lib/types";

export function OptionList({ res, need, picked, onPick, name, allowLocked }: { res: Result; need: Need; picked: string; onPick?: (id: string) => void; name: string; allowLocked?: boolean }) {
  const { X, L, tk, n } = useApp();
  const max = Math.max(1, ...res.options.map((o) => Math.abs(o.net)));
  const first = res.options.find((o) => !o.blocked)?.id;
  return (
    <ol className="divide-y divide-line border-y border-line bg-white">
      {res.options.map((o, i) => {
        const on = o.id === picked, lock = !!o.blocked;
        return (
          <li key={o.id} className={on ? "bg-paddy2/60" : lock ? "bg-[#f3f1f3]" : ""}>
            <label className={`grid grid-cols-[auto_1fr] gap-x-3 px-3 pt-3 sm:px-4 ${lock && !allowLocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
              <input type="radio" name={name} checked={on} disabled={(lock && !allowLocked) || !onPick} onChange={() => onPick?.(o.id)} className="mt-1 h-6 w-6 accent-[#1b6b3a]" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="head text-lg">{n(i + 1)}. {X(o.title)}{o.id === first && <span className="ml-2 rounded bg-mustard px-1.5 py-0.5 align-middle font-sans text-[14px] font-bold">{L("Best fit", "সবচেয়ে মানানসই")}</span>}</span>
                  <strong className="tnum whitespace-nowrap text-lg">{need === "loan" ? `${L("Extra cost", "বাড়তি খরচ")} ${tk(-o.net)}` : tk(o.net)}</strong>
                </span>
                <span className="mt-1 block h-2 rounded-full bg-line/60"><span className={`block h-2 rounded-full ${lock ? "bg-soft/50" : need === "loan" ? "bg-chilli/70" : "bg-paddy"}`} style={{ width: `${(Math.abs(o.net) / max) * 100}%` }} /></span>
                <span className="mt-1 block text-[16px] text-soft">{X(o.how)}</span>
                {!lock && o.factors.filter((f) => !f.k && f.pts < 0).map((f, j) => <span key={j} className="mt-1 block text-[15px] font-semibold text-chilli">{X(f.t)}</span>)}
                {o.memory && <span className="mt-1 block text-[15px] font-semibold text-brinjal2">{X(o.memory)}</span>}
                {lock && <span className="mt-1 flex gap-1.5 font-semibold text-chilli"><svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" className="mt-0.5 shrink-0"><path d="M4 9V6a5 5 0 0110 0v3" fill="none" stroke="currentColor" strokeWidth="2.4" /><rect x="1.5" y="9" width="15" height="12" rx="2" fill="currentColor" /></svg><span>{L("Locked. ", "বন্ধ। ")}{X(o.blocked!)}</span></span>}
              </span>
            </label>
            <Why o={o} />
          </li>
        );
      })}
    </ol>
  );
}
export function Why({ o, flat }: { o: Option; flat?: boolean }) {
  const { X, L, tk, n } = useApp();
  return (
    <details className={flat ? "" : "pb-2 pl-12 pr-3 sm:pl-14"}>
      <summary className="inline-flex min-h-11 items-center font-semibold text-brinjal underline">{L("Why this?", "কেন এটি?")}</summary>
      <div className="grid gap-4 pb-2 text-[16px] sm:grid-cols-2">
        <div><p className="font-semibold">{L("The money", "টাকার হিসাব")}</p>
          <table className="tnum w-full"><tbody>{o.lines.map((l, i) => <tr key={i} className="border-b border-line"><td className="py-1 pr-2">{X(l.t)}</td><td className="whitespace-nowrap py-1 text-right">{tk(l.tk)}</td></tr>)}<tr><td className="py-1 font-bold">{L("Left with you", "হাতে থাকে")}</td><td className="whitespace-nowrap py-1 text-right font-bold">{tk(o.lines.reduce((a, b) => a + b.tk, 0))}</td></tr></tbody></table></div>
        <div><p className="font-semibold">{L("What we weighed", "যা মেপেছি")} {o.score ? `(${n(o.score)}/${n(100)})` : ""}</p>
          <ul>{o.factors.map((f, i) => <li key={i} className="flex justify-between gap-3 border-b border-line py-1"><span>{X(f.t)}</span><span className="tnum font-semibold">{f.pts > 0 ? "+" : ""}{n(f.pts)}</span></li>)}</ul></div>
        <p className="text-[15px] text-soft sm:col-span-2">{L("Records used: ", "যে তথ্য থেকে: ")}{o.cites.map((c) => `${c} ${kbRow(c) ? X(kbRow(c)!.name) : ""}`).join("; ")}</p>
      </div>
    </details>
  );
}
export function Heard({ res }: { res: Result }) {
  const { X, L } = useApp();
  const src = { text: "", profile: L("from the saved farm", "জমা রাখা খামার থেকে"), assumed: L("our guess", "আমাদের অনুমান") };
  return <dl className="flex flex-wrap gap-x-6 gap-y-2">{res.heard.map((h) => <div key={h.key}><dt className="text-[14px] text-soft">{X(h.label)}</dt><dd className="font-semibold">{X(h.value)}{h.from !== "text" && <span className={`ml-1 text-[14px] font-normal ${h.from === "assumed" ? "text-chilli" : "text-soft"}`}>({src[h.from]})</span>}</dd></div>)}</dl>;
}
export function Flags({ res }: { res: Result }) {
  const { X, L } = useApp();
  if (!res.flags.length) return null;
  const c = { block: "border-chilli bg-chilli2", warn: "border-mustard bg-mustard2", info: "border-line bg-white" }, h = { block: L("Stop", "থামুন"), warn: L("Take care", "সাবধান"), info: L("Good to know", "জেনে রাখুন") };
  return <ul className="space-y-2">{[...res.flags].sort((a, b) => "bwi".indexOf(a.level[0]) - "bwi".indexOf(b.level[0])).map((f, i) => <li key={i} className={`border-l-6 px-3 py-2 ${c[f.level]}`}><strong>{h[f.level]}: </strong>{X(f.t)} <span className="text-[14px] text-soft">{f.rule}</span></li>)}</ul>;
}
export function Sure({ v }: { v: number }) {
  const { L, n } = useApp();
  const w = v >= 75 ? L("Quite sure", "বেশ নিশ্চিত") : v >= 50 ? L("Fairly sure", "মোটামুটি নিশ্চিত") : L("Not sure", "নিশ্চিত নই");
  return <span className="inline-flex items-center gap-2 font-semibold"><span className="flex gap-0.5" aria-hidden="true">{[20, 40, 60, 80].map((x) => <span key={x} className={`h-4 w-2 rounded-sm ${v >= x ? "bg-paddy" : "bg-line"}`} />)}</span>{w} ({n(v)}%)</span>;
}
