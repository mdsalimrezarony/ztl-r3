"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { outbreaks, warnNear } from "@/lib/core";
import { crop, DISTRICTS } from "@/lib/kb";
import { Btn } from "@/components/ui";

const at = (d: string) => ({ x: 30 + (DISTRICTS[d].lon - 88.5) * 91, y: 24 + (25.85 - DISTRICTS[d].lat) * 100 });

/** Districts at their real positions. Red or yellow dots are reported problems; lines join the farmers who could be warned. */
export function ProblemMap() {
  const { s, L, X, n, act } = useApp(); const all = outbreaks(s); const [id, setId] = useState<string | null>(null);
  const cur = all.find((o) => o.req.id === id) ?? all.find((o) => o.near.length && !o.warned) ?? all[0];
  if (!cur) return null;
  const me = at(cur.district), farm = (u: string) => s.profiles.find((p) => p.userId === u)!.district;
  const bad = new Map<string, boolean>(); all.forEach((o) => bad.set(o.district, !!bad.get(o.district) || o.urgent));
  const names = new Set([...bad.keys(), ...cur.near.map((f) => farm(f.userId))]);
  return (
    <section aria-labelledby="map" className="mb-8"><h2 id="map" className="text-2xl">{L("Where problems are now", "এখন কোথায় সমস্যা")}</h2>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <svg viewBox="0 0 370 400" className="w-full max-w-sm bg-white" role="img" aria-label={L(`Map of districts. ${all.length} reported problems.`, `জেলার মানচিত্র। ${n(all.length)}টি সমস্যা।`)}>
          {Object.keys(DISTRICTS).map((d) => <circle key={d} cx={at(d).x} cy={at(d).y} r="4" fill="#c9d3ce" />)}
          {cur.near.map((f) => { const p = at(farm(f.userId)); return <g key={f.userId}><line x1={me.x} y1={me.y} x2={p.x} y2={p.y} stroke="#1b6b3a" strokeWidth="2.5" strokeDasharray="5 4" /><circle cx={p.x} cy={p.y} r="7" fill="#1b6b3a" /></g>; })}
          {[...bad].map(([d, u]) => <circle key={d} cx={at(d).x} cy={at(d).y} r="10" fill={u ? "#b3261e" : "#f4bd17"} stroke={d === cur.district ? "#3d1a3a" : "#fff"} strokeWidth={d === cur.district ? 4 : 2} />)}
          {[...names].map((d) => { const p = at(d), left = p.x > 290; return <text key={d} x={p.x + (left ? -15 : 15)} y={p.y + 5} textAnchor={left ? "end" : "start"} fontSize="15" fontWeight="600" fill="#241a24" stroke="#fff" strokeWidth="4" paintOrder="stroke">{X(DISTRICTS[d].name)}</text>; })}
        </svg>
        <div><p className="mb-2 flex flex-wrap gap-x-4 text-[15px]">{[["#b3261e", L("Spreads fast", "দ্রুত ছড়ায়")], ["#f4bd17", L("Other problem", "অন্য সমস্যা")], ["#1b6b3a", L("Farmer to warn", "যাঁকে সতর্ক করবেন")]].map(([c, x]) => <span key={c} className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: c }} />{x}</span>)}</p>
          <ul className="divide-y divide-line border-y border-line bg-white">{all.map((o) => <li key={o.req.id}><button aria-pressed={o === cur} onClick={() => setId(o.req.id)} className={`block min-h-11 w-full border-l-6 px-3 py-2 text-left ${o === cur ? "border-brinjal bg-mist" : "border-transparent"}`}><strong>{X(o.name)}</strong>, {X(crop(o.req.crop!).name)}, {X(DISTRICTS[o.district].name)}</button></li>)}</ul>
          <div className="mt-3 border-t-4 border-brinjal bg-white p-4"><p>{cur.warned ? L(`Warning sent to ${cur.near.length}.`, `${n(cur.near.length)} জনকে সতর্ক করা হয়েছে।`) : cur.near.length ? L(`${cur.near.length} other ${cur.near.length === 1 ? "farmer grows" : "farmers grow"} this crop within 150 km. The nearest is about ${cur.near[0].km} km away.`, `১৫০ কিমির মধ্যে আরও ${n(cur.near.length)} জন এই ফসল করেন। সবচেয়ে কাছের জন প্রায় ${n(cur.near[0].km)} কিমি দূরে।`) : L("No other farmer here grows this crop within 150 km.", "১৫০ কিমির মধ্যে আর কেউ এই ফসল করেন না।")}</p>
            <div className="mt-2 flex flex-wrap items-center gap-4">{cur.near.length > 0 && !cur.warned && <Btn t="main" onClick={() => { setId(cur.req.id); act((x, now) => warnNear(x, cur.req.id, now)); }}>{L("Warn these farmers", "এঁদের সতর্ক করুন")}</Btn>}<Link href={"/admin?r=" + cur.req.id} className="flex min-h-11 items-center font-semibold text-brinjal underline">{L("Open request", "অনুরোধ খুলুন")} {cur.req.id}</Link></div></div>
        </div>
      </div>
    </section>
  );
}
