"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
export function Summary({ en, bn }: { en: string; bn: string }) {
  const { lang } = useApp();
  const a = <p key="e" lang="en" className={lang === "en" ? "text-xl" : "text-soft"}>{en}</p>, b = <p key="b" lang="bn" className={lang === "bn" ? "text-xl" : "text-soft"}>{bn}</p>;
  return <div className="mt-4 max-w-3xl space-y-3 border-l-6 border-mustard pl-4">{lang === "bn" ? [b, a] : [a, b]}</div>;
}
/** Phones only: says that a wide table or diagram moves sideways. */
function Swipe() { const { L } = useApp(); return <p className="noprint sticky left-0 px-2.5 pt-2 text-[14px] text-soft md:hidden">{L("Swipe sideways to see all →", "পুরোটা দেখতে পাশে সরান →")}</p>; }
export function H({ id, en, bn }: { id?: string; en: string; bn: string }) { const { L } = useApp(); return <h2 id={id} className="mt-12 scroll-mt-20">{L(en, bn)}</h2>; }
export function Claims({ built, sim, plan }: { built: [string, string, string][]; sim: string[]; plan: string[] }) {
  const { L } = useApp();
  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">
      <div className="border-t-4 border-paddy pt-3"><h3>{L("Built", "তৈরি")}</h3><ul className="mt-1 divide-y divide-line">{built.map(([a, h, l]) => <li key={a} className="py-2">{a} <Link className="font-semibold text-brinjal underline" href={h}>{l}</Link></li>)}</ul></div>
      <div className="border-t-4 border-mustard pt-3"><h3>{L("Simulated", "অনুকরণ")}</h3><ul className="mt-1 divide-y divide-line">{sim.map((a) => <li key={a} className="py-2">{a}</li>)}</ul></div>
      <div className="border-t-4 border-line pt-3"><h3>{L("Planned", "পরিকল্পিত")}</h3><ul className="mt-1 divide-y divide-line">{plan.map((a) => <li key={a} className="py-2">{a}</li>)}</ul></div>
    </div>
  );
}
export function Table({ head, rows, min = 640 }: { head: string[]; rows: React.ReactNode[][]; min?: number }) {
  return <div className="mt-4 overflow-x-auto bg-white" tabIndex={0} role="region" aria-label={head.join(", ")}>{min > 380 && <Swipe />}<table className="w-full text-left" style={{ minWidth: min }}><thead><tr className="border-b-2 border-brinjal">{head.map((h) => <th key={h} className="p-2.5 align-bottom">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-b border-line align-top">{r.map((c, j) => <td key={j} className="p-2.5">{c}</td>)}</tr>)}</tbody></table></div>;
}
type Nd = { id: string; x: number; y: number; w?: number; h?: number; t: string; s?: string; c?: "dark" | "sun" | "leaf" | "red" | "plain" };
const COL = { dark: ["#3d1a3a", "#fff"], sun: ["#f4bd17", "#231a22"], leaf: ["#1b6b3a", "#fff"], red: ["#fbe4e1", "#8c1d17"], plain: ["#fff", "#231a22"] };
/** Small diagram: boxes joined by arrows from edge to edge. */
export function Diagram({ nodes, edges, w = 900, h, label }: { nodes: Nd[]; edges: [string, string, string?][]; w?: number; h: number; label: string }) {
  const B = Object.fromEntries(nodes.map((n) => [n.id, { ...n, w: n.w ?? 170, h: n.h ?? 62 }]));
  const uid = label.replace(/\W/g, "");
  return (
    <div className="mt-4 overflow-x-auto bg-white p-2" tabIndex={0} role="region" aria-label={label}><Swipe /><svg viewBox={`0 0 ${w} ${h}`} style={{ minWidth: 720 }} className="w-full" role="img" aria-label={label}>
      <defs><marker id={uid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5e2f59" /></marker></defs>
      {edges.map(([a, b, l], i) => {
        const A = B[a], C = B[b], ax = A.x + A.w / 2, ay = A.y + A.h / 2, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
        const hor = Math.abs(cx - ax) - (A.w + C.w) / 2 > Math.abs(cy - ay) - (A.h + C.h) / 2;
        const inX = (v: number, q: typeof A) => v > q.x + 8 && v < q.x + q.w - 8, inY = (v: number, q: typeof A) => v > q.y + 6 && v < q.y + q.h - 6;
        const sx = inX(cx, A) ? cx : ax, ex = inX(ax, C) && sx === ax ? ax : cx, sy = inY(cy, A) ? cy : ay, ey = inY(ay, C) && sy === ay ? ay : cy;
        const p = hor ? [cx > ax ? A.x + A.w : A.x, sy, cx > ax ? C.x : C.x + C.w, ey] : [sx, cy > ay ? A.y + A.h : A.y, ex, cy > ay ? C.y : C.y + C.h];
        const mx = (p[0] + p[2]) / 2, my = (p[1] + p[3]) / 2, d = hor ? `M${p[0]} ${p[1]}H${mx}V${p[3]}H${p[2]}` : `M${p[0]} ${p[1]}V${my}H${p[2]}V${p[3]}`;
        return <g key={i}><path d={d} fill="none" stroke="#5e2f59" strokeWidth="2" markerEnd={`url(#${uid})`} />{l && <text x={mx} y={hor ? my - 6 : my + 5} textAnchor="middle" fontSize="13" fill="#55505a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{l}</text>}</g>;
      })}
      {nodes.map((n) => { const b = B[n.id], [f, t] = COL[n.c ?? "plain"]; return <g key={n.id}><rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill={f} stroke="#3d1a3a" strokeWidth="1.6" /><text x={b.x + b.w / 2} y={b.y + b.h / 2 + (n.s ? -3 : 5)} textAnchor="middle" fontSize="16" fontWeight="700" fill={t}>{n.t}</text>{n.s && <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 16} textAnchor="middle" fontSize="12.5" fill={t}>{n.s}</text>}</g>; })}
    </svg></div>
  );
}
