"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { download, useApp } from "@/lib/store";
import { addCost, addDays, answer, chosen, csv, DEAL, finish, KINDS, PREFS, profileOf, readiness, removeCost, reportPrice, sendDraft, setMemory, setPref, STATUS, taskDone, togglePaper, withdraw, writeDraft } from "@/lib/core";
import { MONTH_NAMES, NEEDS } from "@/lib/agents";
import { BUYERS, CROPS, crop, haul, km, LOANS, MARKETS, PAPERS, priceHistory } from "@/lib/kb";
import type { Cost, CropId, PrefKey, Req, Status } from "@/lib/types";
import { Bars, Btn, Empty, Field, LinkBtn, Tag } from "@/components/ui";
import { Why } from "@/components/options";

export function Requests() {
  const { s, L, X, act, day, n, tk, lang } = useApp(); const router = useRouter();
  const [q, setQ] = useState(""); const [st, setSt] = useState<Status | "">("");
  const mine = s.reqs.filter((r) => r.userId === s.userId);
  const list = mine.filter((r) => (!st || r.status === st) && (!q || (r.id + r.text + (r.crop ? crop(r.crop).name.en + crop(r.crop).name.bn : "")).toLowerCase().includes(q.toLowerCase())));
  if (!mine.length) return <div className="mt-6"><Empty t={L("You have not sent anything yet.", "এখনও কিছু পাঠাননি।")}><LinkBtn href="/app">{L("Ask your first question", "প্রথম প্রশ্ন করুন")}</LinkBtn></Empty></div>;
  return (
    <div className="mt-6">
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Field label={L("Search my requests", "আমার অনুরোধ খুঁজুন")}>{(p) => <input {...p} type="search" value={q} onChange={(e) => setQ(e.target.value)} />}</Field>
        <Field label={L("Show", "দেখান")}>{(p) => <select {...p} value={st} onChange={(e) => setSt(e.target.value as Status)}><option value="">{L("All", "সব")}</option>{(Object.keys(STATUS) as Status[]).map((k) => <option key={k} value={k}>{X(STATUS[k])}</option>)}</select>}</Field>
      </div>
      {!list.length && <Empty t={L("Nothing matches. Clear the search to see all.", "কিছু মেলেনি। সব দেখতে খোঁজা মুছুন।")} />}
      <ul className="space-y-6">
        {list.map((r) => {
          const o = chosen(r), d = s.deals.find((x) => x.reqId === r.id);
          return (
            <li key={r.id} className="border-t-2 border-brinjal bg-white p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><strong>{r.id}</strong><Tag status={r.status} /><span className="text-[15px] text-soft">{X(NEEDS[r.need])}, {day(r.createdAt, true)}</span></div>
              <p className="mt-1 text-lg">“{r.text}”</p>{/* eslint-disable-next-line @next/next/no-img-element */}{r.photo && <img src={r.photo} alt={L("Your photo", "আপনার ছবি")} className="mt-2 h-24 rounded" />}
              <Track r={r} />
              {o && <p><span className="text-soft">{r.finalId && r.finalId !== r.pickedId ? L("Officer changed it to: ", "কর্মকর্তা বদলে দিয়েছেন: ") : L("Your choice: ", "আপনার পছন্দ: ")}</span><strong>{X(o.title)}</strong> ({r.need === "loan" ? L("extra cost ", "বাড়তি খরচ ") + tk(-o.net) : tk(o.net) + L(" in hand", " হাতে")})</p>}
              {r.note && <p className="mt-2 border-l-4 border-mustard pl-3"><strong>{L("Officer: ", "কর্মকর্তা: ")}</strong>{r.note}</p>}
              {r.reply && <p className="mt-1 border-l-4 border-line pl-3"><strong>{L("You: ", "আপনি: ")}</strong>{r.reply}</p>}
              {d && <p className="mt-2"><strong>{X(BUYERS.find((b) => b.id === d.buyerId)!.name)}: </strong>{X(DEAL[d.status])}, {n(d.qtyKg)} {L("kg", "কেজি")} × {tk(d.price)}</p>}
              {r.status === "needs_info" && <Reply r={r} />}
              {r.status === "approved" && o && <p className="mt-2 font-semibold text-paddy">{L("Next: ", "এরপর: ")}{X(o.how)}{o.wait > 0 && r.need === "problem" && ` ${L(`Do not sell for ${o.wait} days.`, `${n(o.wait)} দিন বিক্রি করবেন না।`)}`}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {r.status === "approved" && !d && <Btn t="go" onClick={() => act((x, now) => finish(x, r.id, now))}>{L("I finished this work", "কাজ শেষ করেছি")}</Btn>}
                {r.need === "problem" && ["approved", "done"].includes(r.status) && r.crop && <LinkBtn t="plain" href={`/app?ask=${encodeURIComponent(L(`I want to sell my ${crop(r.crop).name.en.toLowerCase()}`, `আমার ${crop(r.crop).name.bn} বিক্রি করতে চাই`))}`}>{L("Find who to sell to", "কার কাছে বেচব দেখুন")}</LinkBtn>}
                {["waiting", "on_hold", "needs_info"].includes(r.status) && <Btn t="plain" onClick={() => act((x, now) => withdraw(x, r.id, now))}>{L("Take it back", "ফিরিয়ে নিন")}</Btn>}
                {["approved", "waiting", "on_hold"].includes(r.status) && <Btn t="quiet" onClick={() => { const z = act((x, now) => writeDraft(x, r.id, lang, now)); if (z.ok || z.id) router.push("/app?tab=messages"); }}>{L("Write a message", "বার্তা লিখুন")}</Btn>}
              </div>
              {o && <Why o={o} flat />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
function Track({ r }: { r: Req }) {
  const { L } = useApp(); const at = r.status === "done" ? 3 : r.status === "approved" ? 2 : ["rejected", "withdrawn"].includes(r.status) ? -1 : 1;
  if (at < 0) return null; const S = [L("Sent", "পাঠানো"), L("Officer checks", "কর্মকর্তা দেখছেন"), L("You act", "আপনি কাজ করুন"), L("Done", "শেষ")];
  return <ol className="my-3 grid max-w-lg grid-cols-4 text-center text-[14px] leading-tight">{S.map((x, i) => <li key={x} aria-current={i === at ? "step" : undefined} className={i <= at ? "font-semibold" : "text-soft"}><span className={`mb-1 block h-2 ${i < at || at === 3 ? "bg-paddy" : i === at ? "bg-mustard" : "bg-line"}`} />{x}</li>)}</ol>;
}
function Reply({ r }: { r: Req }) {
  const { L, X, act } = useApp(); const [v, setV] = useState(""); const [e, setE] = useState("");
  return <form className="mt-3 max-w-xl" onSubmit={(ev) => { ev.preventDefault(); const o = act((x, now) => answer(x, r.id, v, now)); setE(o.ok ? "" : X(o.msg)); }}><Field label={L("Your answer", "আপনার উত্তর")} error={e}>{(p) => <input {...p} maxLength={300} value={v} onChange={(x) => setV(x.target.value)} />}</Field><button type="submit" className="mt-2 min-h-11 rounded-lg bg-brinjal px-4 font-semibold text-white">{L("Send answer", "উত্তর পাঠান")}</button></form>;
}

export function Calendar() {
  const { s, L, X, act, day, now, n } = useApp();
  const prof = profileOf(s, s.userId); const [c, setC] = useState<CropId | "">("");
  const cr = crop(c || prof?.crop || "rice"); const today = now.slice(0, 10); const m = new Date(now).getUTCMonth() + 1;
  const tasks = s.tasks.filter((k) => k.userId === s.userId).sort((a, b) => (a.date < b.date ? -1 : 1));
  const ics = () => download("khethaat-calendar.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KhetHaat//demo//EN", ...tasks.filter((k) => !k.done).flatMap((k) => ["BEGIN:VEVENT", `UID:${k.id}@khethaat.demo`, `DTSTAMP:${now.replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${k.date.slice(0, 10).replace(/-/g, "")}`, `SUMMARY:${X(k.t).replace(/([,;\\])/g, "\\$1")}`, "END:VEVENT"]), "END:VCALENDAR"].join("\r\n"), "text/calendar");
  const SEASON = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
  return (
    <div className="mt-6 space-y-9">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2>{L("What to do next", "এরপর কী করবেন")}</h2>{tasks.some((k) => !k.done) && <Btn t="plain" onClick={ics}>{L("Save to phone calendar", "ফোনের ক্যালেন্ডারে রাখুন")}</Btn>}</div>
        {!tasks.length ? <div className="mt-3"><Empty t={L("Approved work appears here with its dates, including safe days before selling.", "অনুমোদিত কাজ তারিখসহ এখানে আসবে, বিক্রির আগের নিরাপদ দিনও।")}><LinkBtn href={`/app?ask=${encodeURIComponent(L("What should I plant this month?", "এ মাসে কোন ফসল লাগাব?"))}`}>{L("Ask what to plant", "কী লাগাবেন জিজ্ঞাসা করুন")}</LinkBtn></Empty></div> : (
          <ol className="mt-4 border-l-4 border-brinjal/25">{tasks.map((k) => { const late = !k.done && k.date.slice(0, 10) < today; return <li key={k.id} className="relative pb-4 pl-6"><span className={`absolute -left-[11px] top-3 h-[18px] w-[18px] rounded-full border-4 border-mist ${k.done ? "bg-paddy" : k.kind === "safety" ? "bg-chilli" : "bg-mustard"}`} /><label className="flex min-h-11 cursor-pointer items-start gap-3"><input type="checkbox" checked={k.done} onChange={() => act((x, t) => taskDone(x, k.id, t))} className="mt-1 h-6 w-6 shrink-0 accent-[#1b6b3a]" /><span><strong className="tnum">{day(k.date)}</strong>{late && <span className="ml-2 font-semibold text-chilli">{L("late", "দেরি")}</span>}<span className={`block ${k.done ? "text-soft line-through" : ""}`}>{X(k.t)}</span></span></label></li>; })}</ol>
        )}
      </section>
      <section>
        <h2>{L("Planting calendar", "চাষের ক্যালেন্ডার")}</h2><p className="mt-1 text-soft">{L("Yellow is planting time. Green is growing. The outlined column is this month. Tap a crop for its steps.", "হলুদ মানে লাগানোর সময়। সবুজ মানে বাড়ার সময়। দাগ দেওয়া ঘর এই মাস। ধাপ দেখতে ফসলে চাপুন।")}</p>
        <div className="mt-3 overflow-x-auto bg-white"><table className="w-full min-w-[640px] border-collapse text-[15px]"><thead><tr><th className="p-2 text-left">{L("Crop", "ফসল")}</th>{SEASON.map((x) => <th key={x} className={`p-1 font-semibold ${x === m ? "bg-brinjal text-white" : ""}`}>{X(MONTH_NAMES[x - 1]).slice(0, s.lang === "bn" ? 5 : 3)}</th>)}</tr></thead>
          <tbody>{CROPS.map((k) => { const grow = new Set(k.sow.flatMap((a) => Array.from({ length: Math.round(k.days / 30) }, (_, i) => ((a + i) % 12) + 1))); return <tr key={k.id} className="border-t border-line"><th className="p-1 text-left"><button onClick={() => setC(k.id)} aria-pressed={cr.id === k.id} className={`min-h-11 min-w-11 px-1 text-left font-semibold ${cr.id === k.id ? "text-brinjal underline decoration-2" : "text-brinjal2"}`}>{X(k.name)}</button></th>{SEASON.map((x) => <td key={x} className={`p-1 ${x === m ? "border-x-2 border-brinjal" : ""}`}><span title={k.sow.includes(x) ? L("Plant", "লাগান") : ""} className={`block h-6 rounded-sm text-center text-[13px] font-bold leading-6 ${k.sow.includes(x) ? "bg-mustard" : grow.has(x) ? "bg-paddy/70" : ""}`}>{k.sow.includes(x) ? L("plant", "লাগান") : ""}</span></td>)}</tr>; })}</tbody></table></div>
        <h3 className="mt-5">{X(cr.name)}: {L("steps if you start today", "আজ শুরু করলে যা যা করবেন")}</h3>
        {!cr.sow.includes(m) && <p className="mt-1 font-semibold text-chilli">{L("This month is not a good time to plant it.", "এ মাস এটি লাগানোর ভালো সময় নয়।")}</p>}
        <ol className="mt-3 flex flex-col gap-3 sm:flex-row">{cr.steps.map((x, i) => <li key={i} className="flex-1 border-t-4 border-paddy pt-2"><strong className="tnum">{day(addDays(now, x.day))}</strong><span className="block text-[15px] text-soft">{L(`Day ${x.day}`, `${n(x.day)} দিন`)}</span>{X(x.t)}</li>)}</ol>
      </section>
    </div>
  );
}

export function Costs() {
  const { s, L, X, act, tk, day, now } = useApp();
  const prof = profileOf(s, s.userId); const [crp, setCrp] = useState<CropId>(prof?.crop ?? "rice"); const [kind, setKind] = useState<Cost["kind"]>("seed"); const [amt, setAmt] = useState(""); const [note, setNote] = useState(""); const [date, setDate] = useState(""); const [e, setE] = useState("");
  const mine = s.costs.filter((c) => c.userId === s.userId).sort((a, b) => (a.date < b.date ? 1 : -1)), out = mine.filter((c) => c.kind !== "sale").reduce((a, b) => a + b.tk, 0), inn = mine.filter((c) => c.kind === "sale").reduce((a, b) => a + b.tk, 0);
  const by = (Object.keys(KINDS) as Cost["kind"][]).filter((k) => k !== "sale").map((k) => ({ label: X(KINDS[k]), v: mine.filter((c) => c.kind === k).reduce((a, b) => a + b.tk, 0) })).filter((r) => r.v).sort((a, b) => b.v - a.v);
  const land = prof?.landDec ?? 0, left = Math.max(0, out - inn), yieldKg = prof ? land * crop(prof.crop).yieldPerDec : 0;
  return (
    <div className="mt-6 space-y-8">
      <section className="grid gap-6 bg-brinjal p-5 text-white sm:grid-cols-3">
        <div><p>{L("Money out", "খরচ")}</p><p className="head tnum text-3xl">{tk(out)}</p></div><div><p>{L("Money in", "আয়")}</p><p className="head tnum text-3xl">{tk(inn)}</p></div>
        <div><p>{inn >= out ? L("You are ahead by", "এখন লাভ") : L("Still to earn back", "এখনও তুলতে হবে")}</p><p className="head tnum text-3xl text-mustard">{tk(Math.abs(inn - out))}</p></div>
        {left > 0 && yieldKg > 0 && <p className="sm:col-span-3">{L(`Sell the rest above about Tk ${Math.ceil((left / yieldKg) * 10) / 10} per kg to cover your costs (if the harvest is normal).`, `খরচ তুলতে বাকি ফসল কেজি প্রায় ${tk(Math.ceil(left / yieldKg))}-এর বেশি দরে বেচুন (ফলন স্বাভাবিক হলে)।`)}</p>}
      </section>
      <div className="grid gap-8 lg:grid-cols-2">
        <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); const o = act((x, t) => addCost(x, { crop: crp, kind, tk: Number(amt), date: date || t.slice(0, 10), note }, t)); if (o.ok) { setAmt(""); setNote(""); setE(""); } else setE(X(o.msg)); }}>
          <h2>{L("Write it down", "লিখে রাখুন")}</h2>
          <Field label={L("Amount in taka", "কত টাকা")} error={e}>{(p) => <input {...p} type="number" inputMode="numeric" value={amt} onChange={(x) => { setAmt(x.target.value); setE(""); }} placeholder="500" />}</Field>
          <div className="grid grid-cols-2 gap-3"><Field label={L("What for", "কিসের জন্য")}>{(p) => <select {...p} value={kind} onChange={(x) => setKind(x.target.value as Cost["kind"])}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{X(v)}</option>)}</select>}</Field><Field label={L("Crop", "ফসল")}>{(p) => <select {...p} value={crp} onChange={(x) => setCrp(x.target.value as CropId)}>{CROPS.map((k) => <option key={k.id} value={k.id}>{X(k.name)}</option>)}</select>}</Field></div>
          <div className="grid grid-cols-2 gap-3"><Field label={L("Date", "তারিখ")}>{(p) => <input {...p} type="date" value={date || now.slice(0, 10)} onChange={(x) => setDate(x.target.value)} />}</Field><Field label={L("Note (optional)", "নোট (ইচ্ছা হলে)")}>{(p) => <input {...p} maxLength={80} value={note} onChange={(x) => setNote(x.target.value)} />}</Field></div>
          <button type="submit" className="min-h-12 w-full rounded-lg bg-brinjal px-5 text-lg font-bold text-white sm:w-auto">{L("Add", "যোগ করুন")}</button>
        </form>
        <section><h2>{L("Where the money went", "টাকা কোথায় গেল")}</h2><div className="mt-3">{by.length ? <Bars rows={by} unit={tk} /> : <Empty t={L("Add your first cost to see this.", "প্রথম খরচ লিখলে এখানে দেখা যাবে।")} />}</div></section>
      </div>
      <section><div className="flex flex-wrap items-center justify-between gap-2"><h2>{L("Cost book", "খরচের খাতা")}</h2>{mine.length > 0 && <Btn t="plain" onClick={() => download("khethaat-costs.csv", csv([["Date", "Crop", "Type", "Taka", "Note"], ...mine.map((c) => [c.date, crop(c.crop).name.en, KINDS[c.kind].en, c.tk, c.note])]), "text/csv")}>{L("Download for Excel", "এক্সেলের জন্য নামান")}</Btn>}</div>
        <ul className="mt-2 divide-y divide-line bg-white">{mine.map((c) => <li key={c.id} className="flex items-center gap-3 px-3 py-1"><span className="w-16 shrink-0 text-[15px] text-soft">{day(c.date)}</span><span className="min-w-0 flex-1">{X(KINDS[c.kind])}<span className="block truncate text-[15px] text-soft">{c.note}</span></span><strong className={`tnum ${c.kind === "sale" ? "text-paddy" : ""}`}>{c.kind === "sale" ? "+" : "−"}{tk(c.tk)}</strong><button className="min-h-11 min-w-11 text-chilli" aria-label={L(`Remove ${c.note}`, `${c.note} মুছুন`)} onClick={() => act((x, t) => removeCost(x, c.id, t), (x, t) => addCost(x, c, t))}>✕</button></li>)}</ul></section>
    </div>
  );
}

export function Prices() {
  const { s, L, X, act, tk, n, day } = useApp();
  const prof = profileOf(s, s.userId), from = prof?.district ?? "dhaka"; const [c, setC] = useState<CropId | "">(""); const [kg, setKg] = useState(300); const [mk, setMk] = useState("KM-01"); const [pr, setPr] = useState(""); const [e, setE] = useState("");
  const cr = crop(c || prof?.crop || "brinjal");
  const rows = useMemo(() => MARKETS.map((m) => { const h = priceHistory(cr.id, m), d = km(from, m.district), g = h[7] * kg, cost = haul(d, kg) + g * m.fee + g * Math.min(0.3, (cr.spoil * d) / 100); return { m, h, d, real: Math.max(0, (g - cost) / kg) }; }).sort((a, b) => b.real - a.real), [cr, kg, from]);
  const top = rows[0], loud = [...rows].sort((a, b) => b.h[7] - a.h[7])[0], max = Math.max(...rows.map((r) => r.h[7]));
  const buyers = BUYERS.filter((b) => b.crops.includes(cr.id));
  return (
    <div className="mt-6 space-y-9">
      <section>
        <div className="flex flex-wrap items-end gap-4"><div className="w-44"><Field label={L("Crop", "ফসল")}>{(p) => <select {...p} value={cr.id} onChange={(x) => setC(x.target.value as CropId)}>{CROPS.map((k) => <option key={k.id} value={k.id}>{X(k.name)}</option>)}</select>}</Field></div><div className="w-44"><Field label={L("How many kg", "কত কেজি")}>{(p) => <input {...p} type="number" min={1} max={20000} value={kg || ""} onChange={(x) => setKg(Math.max(0, Math.min(20000, +x.target.value)))} />}</Field></div></div>
        {kg > 0 ? <>
          <p className="head mt-5 text-2xl">{L(`Best after costs: ${top.m.name.en}, Tk ${top.real.toFixed(1)} per kg`, `খরচ বাদে সেরা: ${top.m.name.bn}, কেজি ${tk(top.real)}`)}</p>
          {loud.m.id !== top.m.id && <p className="mt-1">{L(`${loud.m.name.en} shows the highest price (Tk ${loud.h[7]}), but travel, fees and spoiling leave you Tk ${loud.real.toFixed(1)}.`, `${loud.m.name.bn}-এ দর সবচেয়ে বেশি (${tk(loud.h[7])}), তবে পথ, ফি ও নষ্ট বাদে থাকে ${tk(loud.real)}।`)}</p>}
          <ul className="mt-4 divide-y divide-line bg-white">{rows.map((r) => <li key={r.m.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-3 py-3 sm:grid-cols-[15rem_1fr_7rem_6rem] sm:items-center"><span className="font-semibold">{X(r.m.name)}<span className="block text-[15px] font-normal text-soft">{n(r.d)} {L("km away", "কিমি দূরে")}</span></span><span className="order-3 col-span-2 sm:order-none sm:col-span-1"><span className="relative block h-5 rounded-sm bg-line/40"><span className="absolute inset-y-0 left-0 rounded-sm bg-mustard" style={{ width: `${(r.h[7] / max) * 100}%` }} /><span className="absolute inset-y-0 left-0 rounded-sm bg-paddy" style={{ width: `${(r.real / max) * 100}%` }} /></span></span><span className="tnum text-right"><strong>{L(`Tk ${r.real.toFixed(1)}`, tk(r.real))}</strong><span className="block text-[14px] text-soft">{L("market ", "বাজারে ")}{tk(r.h[7])}</span></span><Spark h={r.h} /></li>)}</ul>
          <p className="mt-2 flex flex-wrap gap-4 text-[15px]"><span><span className="mr-1 inline-block h-3 w-5 bg-paddy" />{L("Left with you", "হাতে থাকে")}</span><span><span className="mr-1 inline-block h-3 w-5 bg-mustard" />{L("Lost to travel, fee, spoiling", "পথ, ফি ও নষ্টে যায়")}</span><span>{L("Line: last 8 weeks. Demo prices.", "রেখা: গত ৮ সপ্তাহ। ডেমো দাম।")}</span></p>
          <LinkBtn className="mt-4" href={`/app?ask=${encodeURIComponent(L(`I want to sell ${kg} kg ${cr.name.en.toLowerCase()}`, `${n(kg)} কেজি ${cr.name.bn} বিক্রি করতে চাই`))}`}>{L("Compare with buyers and send to officer", "ক্রেতার সঙ্গে তুলনা করে কর্মকর্তাকে পাঠান")}</LinkBtn>
        </> : <p className="mt-4 font-semibold text-chilli">{L("Enter how many kg you have.", "কত কেজি আছে লিখুন।")}</p>}
      </section>
      {(s.wants ?? []).some((w) => w.open && w.crop === cr.id) && <section className="border-t-4 border-mustard bg-white p-4"><h2>{L("Buyers are asking for this now", "ক্রেতারা এখন এটি চাইছেন")}</h2><ul className="mt-2 divide-y divide-line">{s.wants!.filter((w) => w.open && w.crop === cr.id).map((w) => <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span><strong>{X(BUYERS.find((b) => b.id === w.buyerId)!.name)}</strong>: {n(w.kg)} {L("kg at", "কেজি, দর")} {tk(w.price)}</span><LinkBtn t="plain" href={`/app?ask=${encodeURIComponent(L(`I want to sell ${kg} kg ${cr.name.en.toLowerCase()}`, `${n(kg)} কেজি ${cr.name.bn} বিক্রি করতে চাই`))}`}>{L("Compare first", "আগে তুলনা করুন")}</LinkBtn></li>)}</ul></section>}
      <section><h2>{L("Buyers for this crop", "এই ফসলের ক্রেতা")}</h2><div className="mt-3 overflow-x-auto bg-white"><table className="w-full min-w-[560px] text-left"><thead><tr className="border-b-2 border-brinjal">{[L("Buyer", "ক্রেতা"), L("Smallest amount", "কমপক্ষে"), L("Pays in", "টাকা দেয়"), L("On time", "সময়মতো"), L("Fits you?", "আপনার জন্য?")].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{buyers.map((b) => { const ok = kg >= b.minKg, near = km(from, b.district) <= b.pickupKm; return <tr key={b.id} className="border-b border-line"><td className="p-2 font-semibold">{X(b.name)}</td><td className="p-2">{n(b.minKg)} {L("kg", "কেজি")}</td><td className="p-2">{n(b.payDays)} {L(b.payDays === 1 ? "day" : "days", "দিনে")}</td><td className="p-2">{n(b.onTime)}%</td><td className={`p-2 font-semibold ${ok ? "text-paddy" : "text-chilli"}`}>{ok ? (near ? L("Yes, collects from you", "হ্যাঁ, এসে নেবে") : L("Yes, you deliver", "হ্যাঁ, পৌঁছে দেবেন")) : L(`Need ${b.minKg - kg} kg more`, `আরও ${n(b.minKg - kg)} কেজি লাগবে`)}</td></tr>; })}</tbody></table></div></section>
      <Pool c={cr.id} kg={kg} />
      <section className="grid gap-8 lg:grid-cols-2">
        <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); const o = act((x, t) => reportPrice(x, cr.id, mk, Number(pr), t)); if (o.ok) { setPr(""); setE(""); } else setE(X(o.msg)); }}><h2>{L("Share today’s price", "আজকের দাম জানান")}</h2><p className="text-soft">{L("Seen a price at the haat? It helps your neighbours bargain.", "হাটে দাম দেখেছেন? প্রতিবেশীর দরদামে কাজে লাগবে।")}</p><Field label={L("Market", "বাজার")}>{(p) => <select {...p} value={mk} onChange={(x) => setMk(x.target.value)}>{MARKETS.map((m) => <option key={m.id} value={m.id}>{X(m.name)}</option>)}</select>}</Field><Field label={L(`Price of 1 kg ${cr.name.en.toLowerCase()}`, `১ কেজি ${cr.name.bn}-এর দাম`)} error={e}>{(p) => <input {...p} type="number" inputMode="decimal" value={pr} onChange={(x) => { setPr(x.target.value); setE(""); }} />}</Field><button type="submit" className="min-h-11 rounded-lg bg-brinjal px-5 font-semibold text-white">{L("Share price", "দাম জানান")}</button></form>
        <div><h2>{L("Shared by farmers", "কৃষকেরা জানিয়েছেন")}</h2><ul className="mt-3 divide-y divide-line bg-white">{s.reports.map((r) => <li key={r.id} className="px-3 py-2"><strong>{X(crop(r.crop).name)} {tk(r.price)}</strong>, {X(MARKETS.find((m) => m.id === r.marketId)!.name)} <span className="text-[15px] text-soft">{day(r.at)}</span>{r.odd && <span className="ml-1 font-semibold text-chilli">{L("Being checked", "যাচাই চলছে")}</span>}</li>)}</ul></div>
      </section>
    </div>
  );
}
function Spark({ h }: { h: number[] }) { const a = Math.min(...h), b = Math.max(...h) - a || 1; const { L } = useApp(); return <svg viewBox="0 0 96 34" className="hidden h-9 w-24 sm:block" role="img" aria-label={L(`8 weeks: ${h.join(", ")}`, "৮ সপ্তাহের দাম")}><polyline points={h.map((v, i) => `${3 + i * 12.8},${30 - ((v - a) / b) * 26}`).join(" ")} fill="none" stroke="#5e2f59" strokeWidth="2" /><circle cx="92.6" cy={30 - ((h[7] - a) / b) * 26} r="3.2" fill="#3d1a3a" /></svg>; }
function Pool({ c, kg }: { c: CropId; kg: number }) {
  const { L, X, n } = useApp(); const [k, setK] = useState(3);
  const b = BUYERS.filter((x) => x.crops.includes(c) && x.minKg > kg).sort((x, y) => x.minKg - y.minKg)[0]; if (!b || !kg) return null; const total = kg * (k + 1);
  return <section className="border-l-6 border-mustard bg-mustard2 p-4"><h2>{L("Sell together with neighbours", "প্রতিবেশীদের সঙ্গে মিলে বিক্রি")}</h2><p className="mt-1">{L(`${b.name.en} buys from ${b.minKg} kg. If neighbours bring the same amount as you:`, `${b.name.bn} ${n(b.minKg)} কেজি থেকে কেনে। প্রতিবেশীরা আপনার সমান আনলে:`)}</p><label htmlFor="pool" className="mt-2 block font-semibold">{L(`${k} ${k === 1 ? "neighbour" : "neighbours"}`, `${n(k)} জন প্রতিবেশী`)}</label><input id="pool" type="range" min={1} max={20} value={k} onChange={(e) => setK(+e.target.value)} className="h-11 w-full max-w-sm accent-[#3d1a3a]" /><p className={`font-bold ${total >= b.minKg ? "text-paddy" : "text-chilli"}`}>{total >= b.minKg ? L(`Together you have ${total} kg. That is enough.`, `মোট ${n(total)} কেজি। এতে হবে।`) : L(`Together you have ${total} kg. You need ${b.minKg - total} kg more.`, `মোট ${n(total)} কেজি। আরও ${n(b.minKg - total)} কেজি লাগবে।`)}</p>{total >= b.minKg && <LinkBtn className="mt-2" href={`/app?ask=${encodeURIComponent(L(`Our group wants to sell ${total} kg ${crop(c).name.en.toLowerCase()}`, `আমাদের দল ${n(total)} কেজি ${crop(c).name.bn} বিক্রি করতে চায়`))}`}>{L("Ask as a group", "দল হিসেবে জিজ্ঞাসা করুন")}</LinkBtn>}<span className="sr-only">{X(b.name)}</span></section>;
}

export function LoanTab() {
  const { s, L, X, act, tk, n, day, now } = useApp(); const R = readiness(s, s.userId); const [amt, setAmt] = useState(25000); const [cut, setCut] = useState(15);
  const prof = profileOf(s, s.userId), mine = s.costs.filter((c) => c.userId === s.userId), sales = mine.filter((c) => c.kind === "sale").reduce((a, b) => a + b.tk, 0);
  const crp = prof ? crop(prof.crop) : crop("rice"), val = Math.round((prof?.landDec ?? 10) * crp.yieldPerDec * crp.basePrice * 0.72), hidden = Math.round((val * cut) / 100), bank = Math.round((amt * 0.09 * 5) / 12);
  const tips: Record<string, string> = { nid: L("Keep the card and one copy.", "কার্ড ও একটি কপি রাখুন।"), land: L("A lease paper also counts.", "বর্গার কাগজও চলে।"), costs: L("Filled in for you from your cost book.", "খরচের খাতা থেকে নিজে পূরণ হয়।"), sale: L("Filled in when a buyer pays.", "ক্রেতা টাকা দিলে নিজে পূরণ হয়।"), phone: L("In your own name.", "নিজের নামে।"), group: L("Ask your officer about a group near you.", "কাছের দলের কথা কর্মকর্তাকে জিজ্ঞাসা করুন।") };
  return (
    <div className="mt-6 space-y-9">
      <section className="grid gap-7 lg:grid-cols-[18rem_1fr]">
        <div><h2>{L("Ready for a loan?", "ঋণের জন্য তৈরি?")}</h2>
          <svg viewBox="0 0 200 118" className="mt-3 w-full max-w-72" role="img" aria-label={L(`${R.pct}% ready`, `${n(R.pct)}% তৈরি`)}><path d="M15 105A85 85 0 01185 105" fill="none" stroke="#c9d5ce" strokeWidth="18" pathLength="100" /><path d="M15 105A85 85 0 01185 105" fill="none" stroke="#1b6b3a" strokeWidth="18" pathLength="100" strokeDasharray={`${R.pct} 100`} /><text x="100" y="92" textAnchor="middle" fontSize="36" fontWeight="700" fill="#231a22" style={{ fontFamily: "var(--font-head)" }}>{n(R.pct)}%</text></svg>
          <p>{R.best ? L(`You have the papers for: ${LOANS.find((l) => l.id === R.best)!.name.en}.`, `এর কাগজ আপনার আছে: ${LOANS.find((l) => l.id === R.best)!.name.bn}।`) : L("Tick what you have. We show what to get next.", "যা আছে টিক দিন। এরপর কী লাগবে দেখাব।")}</p><p className="mt-1 text-[15px] text-soft">{L("This is a checklist, not a credit score. A lender decides.", "এটি তালিকা, ঋণের নম্বর নয়। সিদ্ধান্ত ঋণদাতার।")}</p>
        </div>
        <ul className="divide-y divide-line bg-white">{Object.keys(PAPERS).map((p) => <li key={p}><label className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2"><input type="checkbox" checked={R.have.includes(p)} onChange={() => act((x, t) => togglePaper(x, p, t))} className="h-6 w-6 accent-[#1b6b3a]" /><span className="flex-1"><strong>{X(PAPERS[p])}</strong><span className="block text-[15px] text-soft">{tips[p]}</span></span></label></li>)}</ul>
      </section>
      <section><h2>{L("Which loans can you apply for?", "কোন ঋণের আবেদন করতে পারেন?")}</h2><p className="text-[15px] text-soft">{L("Lenders are fictional.", "ঋণদাতারা কাল্পনিক।")}</p><ul className="mt-3 divide-y divide-line bg-white">{LOANS.map((l) => { const miss = l.papers.filter((p) => !R.have.includes(p)); return <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3"><span><strong>{X(l.name)}</strong><span className="block text-[15px] text-soft">{X(l.about)} {n(l.ratePct)}% {L("a year, up to", "বছরে, সর্বোচ্চ")} {tk(l.maxTk)}</span></span><span className={`font-semibold ${miss.length ? "text-chilli" : "text-paddy"}`}>{miss.length ? L("Still needed: ", "এখনও লাগবে: ") + miss.map((p) => X(PAPERS[p])).join(", ") : L("Papers ready", "কাগজ তৈরি")}</span></li>; })}</ul>
        <div className="mt-4 flex flex-wrap gap-2"><LinkBtn href={`/app?ask=${encodeURIComponent(L("I need a loan of 25000 taka", "২৫ হাজার টাকা ঋণ দরকার"))}`}>{L("Compare loans", "ঋণ তুলনা করুন")}</LinkBtn><Btn t="plain" onClick={() => print()}>{L("Print my farm summary", "খামারের সারাংশ ছাপান")}</Btn></div></section>
      <section className="border-t-4 border-chilli bg-white p-4 sm:p-5"><h2>{L("What does a trader’s advance really cost?", "দাদনের আসল খরচ কত?")}</h2><p className="mt-1 text-soft">{L("With dadon you often must sell to the same trader for less. That discount is the hidden cost.", "দাদন নিলে প্রায়ই সেই মহাজনের কাছেই কম দামে বেচতে হয়। সেই কমটাই লুকানো খরচ।")}</p>
        <div className="mt-3 grid gap-6 sm:grid-cols-2"><label className="block font-semibold">{L("Advance", "দাদন")}: {tk(amt)}<input type="range" min={5000} max={100000} step={5000} value={amt} onChange={(e) => setAmt(+e.target.value)} className="h-11 w-full accent-[#3d1a3a]" /></label><label className="block font-semibold">{L("Lower price the trader gives", "মহাজন যতটা কম দাম দেন")}: {n(cut)}%<input type="range" min={0} max={40} value={cut} onChange={(e) => setCut(+e.target.value)} className="h-11 w-full accent-[#3d1a3a]" /></label></div>
        <Bars unit={tk} rows={[{ label: L("Hidden cost of the advance", "দাদনের লুকানো খরচ"), v: hidden, tone: "bg-chilli" }, { label: L("Bank crop loan, 5 months", "ব্যাংক ঋণ, ৫ মাস"), v: bank, tone: "bg-paddy" }]} />
        <p className="mt-2 text-[15px] text-soft">{L(`Based on a ${crp.name.en.toLowerCase()} harvest worth about ${tk(val)} at the farm gate.`, `বাড়িতে প্রায় ${tk(val)} দামের ${crp.name.bn} ধরে হিসাব।`)}</p></section>
      <section className="hidden print:block"><h2>{X(s.users.find((u) => u.id === s.userId)!.name)}</h2><p>{prof && `${X(crp.name)}, ${n(prof.landDec)} ${L("decimal", "শতক")}`}. {day(now)}</p><p>{L("Costs recorded", "লেখা খরচ")}: {tk(mine.filter((c) => c.kind !== "sale").reduce((a, b) => a + b.tk, 0))}. {L("Sales recorded", "লেখা বিক্রি")}: {tk(sales)}.</p></section>
    </div>
  );
}

export function Messages() {
  const { s, L, X, act, day, lang } = useApp(); const [rq, setRq] = useState("");
  const mine = s.drafts.filter((d) => d.userId === s.userId), reqs = s.reqs.filter((r) => r.userId === s.userId && !["withdrawn"].includes(r.status));
  return (
    <div className="mt-6 max-w-3xl space-y-7">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); act((x, now) => writeDraft(x, rq || reqs[0]?.id, lang, now)); }}><div className="min-w-0 flex-1 basis-64"><Field label={L("Write a message about", "যে বিষয়ে বার্তা")}>{(p) => <select {...p} value={rq} onChange={(e) => setRq(e.target.value)}>{reqs.map((r) => <option key={r.id} value={r.id}>{r.id}: {r.text.slice(0, 50)}</option>)}{!reqs.length && <option>{L("No requests yet", "এখনও অনুরোধ নেই")}</option>}</select>}</Field></div><button type="submit" disabled={!reqs.length} className="min-h-11 rounded-lg bg-brinjal px-5 font-semibold text-white disabled:opacity-50">{L("Write it for me", "আমার হয়ে লিখুন")}</button></form>
      {!mine.length && <Empty t={L("No messages yet. Nothing is sent without your approval.", "এখনও বার্তা নেই। আপনার অনুমতি ছাড়া কিছু যায় না।")} />}
      {mine.map((d) => d.status === "draft" ? <DraftBox key={d.id} id={d.id} body={d.body} to={X(d.to)} req={d.reqId} /> : <article key={d.id} className="border-l-4 border-line pl-4"><p className="font-semibold">{L("To", "প্রাপক")}: {X(d.to)} <span className="font-normal text-soft">({d.status === "sent" ? L("delivered in this demo", "এই ডেমোতে পৌঁছেছে") : L("discarded", "বাদ")}, {day(d.createdAt)})</span></p><p>{d.body}</p></article>)}
    </div>
  );
}
function DraftBox({ id, body, to, req }: { id: string; body: string; to: string; req: string }) {
  const { L, act, X } = useApp(); const [v, setV] = useState(body); const [e, setE] = useState("");
  return <article className="border-t-4 border-mustard bg-white p-4"><Field label={`${L("To", "প্রাপক")}: ${to} (${req})`} error={e} hint={L("Read it and change anything. It goes nowhere until you approve.", "পড়ুন, যা ইচ্ছা বদলান। অনুমতি না দিলে কোথাও যাবে না।")}>{(p) => <textarea {...p} rows={4} maxLength={600} value={v} onChange={(x) => setV(x.target.value)} />}</Field><div className="mt-3 flex flex-wrap gap-2"><Btn t="go" onClick={() => { const o = act((x, now) => sendDraft(x, id, v, true, now)); if (!o.ok) setE(X(o.msg)); }}>{L("Approve and send", "অনুমতি দিয়ে পাঠান")}</Btn><Btn t="quiet" onClick={() => act((x, now) => sendDraft(x, id, v, false, now))}>{L("Discard", "বাদ দিন")}</Btn></div></article>;
}

export function Memory() {
  const { s, L, X, act, day } = useApp(); const mine = s.prefs.filter((p) => p.userId === s.userId);
  return (
    <div className="mt-6 max-w-3xl space-y-6">
      <p className="text-lg">{L("These change the order of your choices. They never hide one.", "এগুলো আপনার পথগুলোর ক্রম বদলায়। কোনোটি লুকায় না।")}</p>
      <label className="flex min-h-14 cursor-pointer items-center gap-3 bg-white px-4 font-semibold"><input type="checkbox" checked={s.memoryOn} onChange={(e) => act((x, now) => setMemory(x, e.target.checked, now))} className="h-6 w-6 accent-[#1b6b3a]" />{L("Remember what I prefer", "আমার পছন্দ মনে রাখুন")}</label>
      <ul className={`divide-y divide-line bg-white ${s.memoryOn ? "" : "opacity-60"}`}>{(Object.keys(PREFS) as PrefKey[]).map((k) => { const p = mine.find((x) => x.key === k); return <li key={k} className="flex flex-wrap items-center gap-3 px-4 py-2"><label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3"><input type="checkbox" checked={!!p?.on} disabled={!s.memoryOn} onChange={(e) => act((x, now) => setPref(x, k, e.target.checked, now))} className="h-6 w-6 accent-[#1b6b3a]" /><span>{X(PREFS[k])}{p && <span className="block text-[15px] text-soft">{p.source === "learned" ? L("Learned from your past choices", "আপনার আগের পছন্দ থেকে শেখা") : L("You told us", "আপনি বলেছেন")}, {day(p.createdAt)}</span>}</span></label>{p && <Btn t="quiet" onClick={() => act((x, now) => setPref(x, k, null, now))}>{L("Forget", "ভুলে যান")}</Btn>}</li>; })}</ul>
      <LinkBtn t="plain" href="/data">{L("Download or delete all my data", "আমার সব তথ্য নামান বা মুছুন")}</LinkBtn>
    </div>
  );
}
