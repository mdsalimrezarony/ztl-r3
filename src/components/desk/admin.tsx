"use client";
import Link from "next/link";
import { ProblemMap } from "./map";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { download, useApp, useRole } from "@/lib/store";
import { alerts, chosen, csv, decide, setRules, STATUS, undo, user } from "@/lib/core";
import { DEFAULT_RULES, NEEDS } from "@/lib/agents";
import { BUYERS, crop, CROPS, DISTRICTS, KB_COUNT, KB_ROWS } from "@/lib/kb";
import type { Need, Req, Rules, Status } from "@/lib/types";
import { Bars, Btn, Demo, Empty, Field, Tabs, Tag } from "@/components/ui";
import { Flags, Heard, OptionList, Sure } from "@/components/options";

export function AdminDesk() {
  const { L, s, X } = useApp(); useRole("officer");
  const off = s.users.find((u) => u.id === "U-11")!;
  return <><div className="flex flex-wrap items-end justify-between gap-2"><h1 className="text-3xl">{L("Officer desk", "কর্মকর্তার ডেস্ক")}</h1><p className="text-soft">{X(off.name)}, {X(off.about)} ({L("demo", "ডেমো")})</p></div><Suspense fallback={<Inner tab="queue" />}><Live /></Suspense></>;
}
function Live() { const q = useSearchParams(); return <Inner tab={q.get("tab") ?? "queue"} rid={q.get("r")} />; }
function Inner({ tab, rid }: { tab: string; rid?: string | null }) {
  const { s, now } = useApp(); const A = alerts(s, now), open = s.reqs.filter((r) => ["waiting", "on_hold"].includes(r.status)).length;
  const T = [{ id: "queue", t: { en: "To decide", bn: "সিদ্ধান্ত বাকি" }, count: open }, { id: "alerts", t: { en: "Alerts", bn: "সতর্কতা" }, count: A.length }, { id: "records", t: { en: "Records", bn: "তথ্য" } }, { id: "people", t: { en: "People", bn: "মানুষ" } }, { id: "rules", t: { en: "Ranking rules", bn: "ক্রমের নিয়ম" } }, { id: "numbers", t: { en: "Numbers", bn: "সংখ্যা" } }];
  const cur = T.some((x) => x.id === tab) ? tab : "queue";
  return <><Tabs items={T} value={cur} base="/admin" /><div className="mt-5">{cur === "queue" && <Queue rid={rid} />}{cur === "alerts" && <Alerts />}{cur === "records" && <Records />}{cur === "people" && <People />}{cur === "rules" && <RuleTab key={JSON.stringify(s.rules)} />}{cur === "numbers" && <Numbers />}</div></>;
}

function Queue({ rid }: { rid?: string | null }) {
  const { s, L, X, n, day } = useApp();
  const [pick, setPick] = useState<string | null>(null); const [all, setAll] = useState(false);
  const open = s.reqs.filter((r) => ["waiting", "on_hold", "needs_info"].includes(r.status));
  const plain = open.find((r) => r.status === "waiting" && !r.urgent && r.result.options.length > 1);
  const cur = s.reqs.find((r) => r.id === (pick ?? rid)) ?? plain ?? open[0] ?? s.reqs[0];
  const hot = open.filter((r) => r.status === "on_hold" || (r.urgent && r.status === "waiting"));
  const list = all ? s.reqs : open;
  if (!cur) return <Empty t={L("No requests yet. They arrive when a farmer sends a choice.", "এখনও অনুরোধ নেই। কৃষক পাঠালে এখানে আসবে।")} />;
  return (
    <>
      {hot.length > 0 && <div role="status" className="mb-5 border-l-6 border-chilli bg-chilli2 px-4 py-2"><strong className="text-chilli">{L(`${hot.length} need attention first: `, `${n(hot.length)}টি আগে দেখা দরকার: `)}</strong>{hot.map((r) => <button key={r.id} onClick={() => setPick(r.id)} className="mr-3 min-h-11 font-semibold text-chilli underline">{r.id} {r.status === "on_hold" ? L("(held)", "(থামানো)") : L("(spreads fast)", "(দ্রুত ছড়ায়)")}</button>)}</div>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          <div className="flex items-center justify-between"><h2 className="text-lg">{all ? L("All requests", "সব অনুরোধ") : L("Open requests", "খোলা অনুরোধ")}</h2><button className="min-h-11 text-[15px] font-semibold text-brinjal underline" onClick={() => setAll(!all)}>{all ? L("Open only", "শুধু খোলা") : L("Show all", "সব দেখান")}</button></div>
          <ul className="divide-y divide-line border-y border-line bg-white">{list.map((r) => <li key={r.id}><button onClick={() => { setPick(r.id); scrollTo({ top: 0, behavior: "smooth" }); }} aria-current={cur.id === r.id} className={`block w-full px-3 py-2.5 text-left ${cur.id === r.id ? "border-l-6 border-brinjal bg-mist" : "border-l-6 border-transparent hover:bg-mist"}`}><span className="flex justify-between gap-2"><strong>{X(user(s, r.userId)?.name ?? { en: "Farmer", bn: "কৃষক" })}</strong><span className="text-[14px] text-soft">{day(r.createdAt)}</span></span><span className="block truncate text-[15px]">{r.text}</span><Tag status={r.status} /></button></li>)}</ul>
        </div>
        <Detail r={cur} key={cur.id + cur.status} />
      </div>
    </>
  );
}
function Detail({ r }: { r: Req }) {
  const { s, L, X, act, day, tk } = useApp();
  const [opt, setOpt] = useState(r.finalId ?? r.pickedId); const [note, setNote] = useState(""); const [err, setErr] = useState("");
  const f = user(s, r.userId), o = r.result.options.find((x) => x.id === opt), can = ["waiting", "on_hold"].includes(r.status), changed = !!opt && opt !== r.pickedId;
  const past = s.reqs.filter((x) => x.userId === r.userId && x.id !== r.id).length;
  const go = (a: "approve" | "reject" | "ask") => { const z = act((x, now) => decide(x, r.id, a, now, opt || undefined, note), a === "ask" ? undefined : (x, now) => undo(x, r.id, now)); setErr(z.ok ? "" : X(z.msg)); };
  const Bar = () => can ? (
    <div className="border-t-4 border-brinjal bg-white p-4">
      {o && <p className="mb-2">{changed ? L("You are changing the choice to ", "আপনি পছন্দ বদলাচ্ছেন: ") : L("Farmer chose ", "কৃষক বেছেছেন: ")}<strong>{X(o.title)}</strong></p>}
      <Field label={L("Note to the farmer", "কৃষকের জন্য কথা")} hint={changed || r.status === "on_hold" ? L("Needed here: say why, in 10 letters or more.", "এখানে দরকার: কেন, অন্তত ১০ অক্ষরে লিখুন।") : L("Optional when you agree. Needed to reject or ask.", "একমত হলে না লিখলেও চলে। বাতিল বা প্রশ্নে লাগবে।")} error={err}>{(p) => <textarea {...p} rows={2} maxLength={400} value={note} onChange={(e) => { setNote(e.target.value); setErr(""); }} />}</Field>
      <div className="mt-3 flex flex-wrap gap-2"><Btn t="go" className="min-h-12 w-full px-6 text-lg" onClick={() => go("approve")}>{!r.result.options.length ? L("Send my advice", "আমার পরামর্শ পাঠান") : changed ? L("Change and approve", "বদলে অনুমোদন দিন") : L("Approve", "অনুমোদন দিন")}</Btn><Btn t="plain" onClick={() => go("ask")}>{L("Ask a question", "প্রশ্ন করুন")}</Btn><Btn t="danger" onClick={() => go("reject")}>{L("Reject", "বাতিল করুন")}</Btn></div>
    </div>) : (
    <div className="border-t-4 border-line bg-white p-4"><p className="text-lg"><Tag status={r.status} /> {r.decidedBy && <span>{L("by ", "")}{X(user(s, r.decidedBy)!.name)}, {day(r.updatedAt, true)}</span>}</p>{r.note && <p className="mt-1">“{r.note}”</p>}{chosen(r) && <p className="mt-1">{L("Choice: ", "পছন্দ: ")}<strong>{X(chosen(r)!.title)}</strong></p>}{["approved", "rejected"].includes(r.status) && <Btn t="plain" className="mt-3" onClick={() => act((x, now) => undo(x, r.id, now))}>{L("Undo this decision", "এই সিদ্ধান্ত ফেরান")}</Btn>}</div>);
  return (
    <article className="order-1 min-w-0 space-y-4 lg:order-2">
      <header><p className="flex flex-wrap items-center gap-2"><strong>{r.id}</strong><Tag status={r.status} /><span className="text-soft">{X(NEEDS[r.need])}, {day(r.createdAt, true)}</span></p><h2 className="mt-1">“{r.text}”</h2><p className="mt-1 text-soft">{f && X(f.name)}, {f && X(DISTRICTS[f.district].name)}. {L(past === 1 ? "1 earlier request." : `${past} earlier requests.`, `আগের অনুরোধ ${past}টি।`)}{r.reply && <span className="mt-1 block border-l-4 border-mustard pl-3 text-ink"><strong>{L("Farmer answered: ", "কৃষকের উত্তর: ")}</strong>{r.reply}</span>}</p></header>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {r.photo && <figure><img src={r.photo} alt={L("Photo from the farmer", "কৃষকের পাঠানো ছবি")} className="max-h-72 rounded border border-line" /><figcaption className="text-[15px] text-soft">{L("Photo from the farmer. The simulated AI did not read it.", "কৃষকের ছবি। অনুকরণ করা এআই এটি পড়েনি।")}</figcaption></figure>}
      {r.result.heard.length > 0 && <Heard res={r.result} />}
      {r.result.diagnosis[0] && <p className="text-lg">{L("Looks like ", "মনে হচ্ছে ")}<strong>{X(r.result.diagnosis[0].name)}</strong></p>}
      <p className="flex flex-wrap items-center gap-3"><Sure v={r.result.confidence} /><Demo /></p>
      <Flags res={r.result} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_18.5rem]"><div className="min-w-0">
      {r.result.options.length ? <div><p className="mb-1 font-semibold">{L("Ranked choices", "সাজানো পথ")}{r.result.baseline && <span className="font-normal text-soft">. {X(r.result.baseline.title)}: {tk(Math.abs(r.result.baseline.net))}</span>}</p><OptionList res={r.result} need={r.need} picked={opt} onPick={can ? setOpt : undefined} name={"o" + r.id} allowLocked={can} /></div> : <p className="border-l-6 border-mustard bg-mustard2 p-3">{X(r.result.message)}</p>}
      </div>
      <div id="decide" className="scroll-mt-20 self-start lg:sticky lg:top-20">{Bar()}</div></div>
      {can && o && !changed && r.status === "waiting" && <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-2 border-t border-line bg-white px-4 py-2 lg:hidden"><Btn t="go" className="flex-1" aria-label={L("Approve the farmer's choice", "কৃষকের পছন্দ অনুমোদন দিন")} onClick={() => go("approve")}>{L("Approve choice", "পছন্দ অনুমোদন")}</Btn><a href="#decide" className="flex min-h-11 items-center px-2 font-semibold text-brinjal underline">{L("Other decisions", "অন্য সিদ্ধান্ত")}</a></div>}
    </article>
  );
}
function Alerts() {
  const { s, now, X, L } = useApp(); const A = alerts(s, now);
  return <><ProblemMap /><h2 className="mb-3 text-2xl">{L("What needs a look", "যা দেখা দরকার")}</h2>{List()}</>;
  function List() {
  if (!A.length) return <Empty t={L("Nothing unusual right now.", "এখন অস্বাভাবিক কিছু নেই।")} />;
  return <ul className="divide-y divide-line border-y border-line bg-white">{A.map((a) => <li key={a.id} className={`grid gap-x-4 border-l-6 px-4 py-3 sm:grid-cols-[1fr_auto] ${a.level === "high" ? "border-chilli" : "border-mustard"}`}><div><strong>{X(a.t)}</strong><p><span className="text-soft">{L("Why: ", "কেন: ")}</span>{X(a.why)}</p></div><Link href={a.href} className="flex min-h-11 items-center font-semibold text-brinjal underline">{a.href.startsWith("/admin") ? L("Open request", "অনুরোধ খুলুন") : L("See in farmer view", "কৃষকের পাতায় দেখুন")}</Link></li>)}</ul>;
}
}
type Row = { id: string; kind: string; name: string; detail: string; status?: Status; href?: string };
function Records() {
  const { s, L, X, n, tk } = useApp(); const [q, setQ] = useState(""); const [k, setK] = useState("");
  const rows: Row[] = [
    ...s.reqs.map((r) => ({ id: r.id, kind: L("Request", "অনুরোধ"), name: X(user(s, r.userId)?.name ?? { en: "", bn: "" }) + ", " + (r.crop ? X(crop(r.crop).name) : X(NEEDS[r.need])), detail: r.text, status: r.status, href: "/admin?r=" + r.id })),
    ...s.deals.map((d) => ({ id: d.id, kind: L("Offer", "প্রস্তাব"), name: X(BUYERS.find((b) => b.id === d.buyerId)!.name), detail: `${d.qtyKg} kg ${X(crop(d.crop).name)}, ${tk(d.price)}, ${d.status}` })),
    ...KB_ROWS.map((r) => ({ id: r.id, kind: X(r.type), name: X(r.name), detail: X(r.detail) })),
  ];
  const kinds = [...new Set(rows.map((r) => r.kind))], words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = rows.filter((r) => (!k || r.kind === k) && words.every((w) => `${r.id} ${r.name} ${r.detail} ${r.kind} ${r.status ? X(STATUS[r.status]) : ""}`.toLowerCase().includes(w)));
  return (
    <div className="space-y-4"><div className="grid gap-3 sm:grid-cols-[1fr_15rem_auto] sm:items-end"><Field label={L("Search everything", "সব কিছুতে খুঁজুন")}>{(p) => <input {...p} type="search" placeholder={L("Try: brinjal waiting", "যেমন: বেগুন")} value={q} onChange={(e) => setQ(e.target.value)} />}</Field><Field label={L("Type", "ধরন")}>{(p) => <select {...p} value={k} onChange={(e) => setK(e.target.value)}><option value="">{L("All types", "সব ধরন")}</option>{kinds.map((x) => <option key={x}>{x}</option>)}</select>}</Field><Btn t="plain" onClick={() => download("khethaat-records.csv", csv([["ID", "Type", "Name", "Detail", "Status"], ...list.map((r) => [r.id, r.kind, r.name, r.detail, r.status ?? ""])]), "text/csv")}>{L("Download list", "তালিকা নামান")}</Btn></div>
      <p className="text-soft" aria-live="polite">{L(`${list.length} of ${rows.length} records. ${KB_COUNT} are knowledge records.`, `${n(rows.length)}টির মধ্যে ${n(list.length)}টি। জ্ঞানভান্ডারে ${n(KB_COUNT)}টি।`)}</p>
      {!list.length && <Empty t={L("Nothing matches. Try one word, such as potato.", "কিছু মেলেনি। একটি শব্দ দিন, যেমন আলু।")} />}
      <ul className="divide-y divide-line bg-white">{list.map((r) => <li key={r.id} className="grid gap-x-4 px-3 py-2 sm:grid-cols-[5rem_9rem_1fr_auto]"><strong>{r.href ? <Link href={r.href} className="inline-flex min-h-11 items-center text-brinjal underline sm:min-h-0">{r.id}</Link> : r.id}</strong><span className="text-[15px] text-soft">{r.kind}</span><span className="min-w-0"><strong className="font-semibold">{r.name}</strong><span className="block text-[15px] text-soft">{r.detail}</span></span>{r.status && <span><Tag status={r.status} /></span>}</li>)}</ul></div>
  );
}
function People() {
  const { s, L, X, n } = useApp(); const R = { farmer: L("Farmer", "কৃষক"), officer: L("Officer", "কর্মকর্তা"), buyer: L("Buyer", "ক্রেতা") };
  return <><p className="mb-3 text-soft">{L("All people here are fictional.", "এখানে সবাই কাল্পনিক।")}</p><div className="overflow-x-auto bg-white"><table className="w-full min-w-[620px] text-left"><thead><tr className="border-b-2 border-brinjal">{[L("Name", "নাম"), L("Role", "ভূমিকা"), L("District", "জেলা"), L("Farm", "খামার"), L("Requests", "অনুরোধ"), L("Open", "খোলা")].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{s.users.map((u) => { const p = s.profiles.find((x) => x.userId === u.id), rs = s.reqs.filter((r) => r.userId === u.id); return <tr key={u.id} className="border-b border-line"><td className="p-2 font-semibold">{X(u.name)}</td><td className="p-2">{R[u.role]}</td><td className="p-2">{X(DISTRICTS[u.district].name)}</td><td className="p-2">{p ? `${X(crop(p.crop).name)}, ${n(p.landDec)} ${L("decimal", "শতক")}` : "–"}</td><td className="tnum p-2">{u.role === "farmer" ? n(rs.length) : "–"}</td><td className="tnum p-2">{u.role === "farmer" ? n(rs.filter((r) => ["waiting", "on_hold", "needs_info"].includes(r.status)).length) : "–"}</td></tr>; })}</tbody></table></div></>;
}
function RuleTab() {
  const { s, L, X, act, n } = useApp(); const [r, setR] = useState<Rules>(s.rules); const [e, setE] = useState("");
  const W = [["money", L("Money left in hand", "হাতে থাকা টাকা")], ["safety", L("Safety and trust", "নিরাপত্তা ও ভরসা")], ["speed", L("Speed", "দ্রুততা")], ["ease", L("Ease and low cost", "সহজ ও কম খরচ")]] as const;
  const save = (x: Rules) => { const o = act((q, now) => setRules(q, x, now)); setE(o.ok ? "" : X(o.msg)); };
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section><h2>{L("How much each thing counts", "কোনটির গুরুত্ব কত")}</h2><p className="mt-1 text-soft">{L("New requests use these. Old answers stay as they were.", "নতুন অনুরোধে চলবে। পুরোনো উত্তর বদলাবে না।")}</p>
        <div className="mt-4 space-y-3">{W.map(([k, l]) => <div key={k}><label htmlFor={"r" + k} className="flex justify-between font-semibold"><span>{l}</span><span className="tnum">{n(r.weights[k])}</span></label><input id={"r" + k} type="range" min={0} max={100} value={r.weights[k]} onChange={(x) => setR({ ...r, weights: { ...r.weights, [k]: +x.target.value } })} className="h-11 w-full accent-[#3d1a3a]" /></div>)}
          <Field label={L("Officer must check loans above (taka)", "যত টাকার বেশি ঋণ কর্মকর্তা দেখবেন")}>{(p) => <input {...p} type="number" min={0} value={r.loanHold} onChange={(x) => setR({ ...r, loanHold: Math.max(0, +x.target.value) })} />}</Field>
          <Field label={L("Hold a request when sureness is below (%)", "নিশ্চয়তা যত %-এর কম হলে থামবে")}>{(p) => <input {...p} type="number" min={0} max={95} value={r.minConfidence} onChange={(x) => setR({ ...r, minConfidence: Math.max(0, Math.min(95, +x.target.value)) })} />}</Field>
          {e && <p role="alert" className="font-semibold text-chilli">{e}</p>}
          <div className="flex gap-2"><Btn onClick={() => save(r)}>{L("Save rules", "নিয়ম জমা দিন")}</Btn><Btn t="quiet" onClick={() => save(structuredClone(DEFAULT_RULES))}>{L("Back to normal", "আগের মতো")}</Btn></div></div></section>
      <section><h2>{L("Safety rules that always run", "যে নিরাপত্তা নিয়ম সব সময় চলে")}</h2><ul className="mt-3 divide-y divide-line bg-white">{KB_ROWS.filter((x) => x.id.startsWith("KR")).map((x) => <li key={x.id} className="px-4 py-3"><strong>{X(x.name)}</strong> <span className="text-[14px] text-soft">{x.id}</span><span className="block">{X(x.detail)}</span></li>)}</ul></section>
    </div>
  );
}
function Numbers() {
  const { s, L, X, n, tk } = useApp();
  const dec = s.reqs.filter((r) => r.decidedBy), hrs = dec.length ? dec.reduce((a, r) => a + Math.max(0, (new Date(s.audit.filter((x) => x.target === r.id && ["Approved", "Changed and approved", "Rejected", "Asked a question"].includes(x.action)).at(-1)?.at ?? r.updatedAt).getTime() - new Date(r.createdAt).getTime()) / 36e5), 0) / dec.length : 0;
  const good = s.reqs.filter((r) => ["approved", "done"].includes(r.status)), extra = good.reduce((a, r) => { const o = chosen(r); return a + (o && r.result.baseline ? Math.max(0, o.net - r.result.baseline.net) : 0); }, 0);
  const sick = good.filter((r) => r.need === "problem" && chosen(r)), nospray = sick.filter((r) => chosen(r)!.kind !== "chemical").length;
  const big: [string, string][] = [[tk(extra), L("more in farmers’ hands than doing nothing or the usual choice (estimated from approved requests)", "কিছু না করা বা সাধারণ পথের চেয়ে কৃষকের হাতে বেশি (অনুমোদিত অনুরোধের হিসাব)")], [`${n(Math.round(hrs))} ${L("hours", "ঘণ্টা")}`, L("average wait for an officer", "কর্মকর্তার উত্তরের গড় সময়")], [`${n(nospray)}/${n(sick.length)}`, L("approved crop problems solved without spray", "স্প্রে ছাড়া সমাধান")]];
  const st = (Object.keys(STATUS) as Status[]).map((k) => ({ label: X(STATUS[k]), v: s.reqs.filter((r) => r.status === k).length }));
  return (
    <div className="space-y-8"><p className="text-soft">{L("Calculated from the records in this browser right now.", "এই ব্রাউজারের তথ্য থেকে এখনই হিসাব করা।")}</p>
      <dl className="grid gap-5 sm:grid-cols-3">{big.map(([a, b]) => <div key={b} className="flex flex-col-reverse justify-end border-t-4 border-mustard pt-2"><dt>{b}</dt><dd className="head tnum text-4xl">{a}</dd></div>)}</dl>
      <div className="grid gap-9 lg:grid-cols-2"><section><h2 className="mb-3">{L("Where requests stand", "অনুরোধের অবস্থা")}</h2><Bars rows={st} /></section><section><h2 className="mb-3">{L("What farmers ask for", "কৃষক কী চান")}</h2><Bars rows={(Object.keys(NEEDS) as Need[]).map((k) => ({ label: X(NEEDS[k]), v: s.reqs.filter((r) => r.need === k).length, tone: "bg-paddy" }))} /></section><section><h2 className="mb-3">{L("Requests by crop", "ফসল অনুযায়ী")}</h2><Bars rows={CROPS.map((c) => ({ label: X(c.name), v: s.reqs.filter((r) => r.crop === c.id).length, tone: "bg-mustard" })).filter((r) => r.v).sort((a, b) => b.v - a.v)} /></section><section><h2 className="mb-3">{L("Spending by farmers", "কৃষকের খরচ")}</h2><Bars unit={tk} rows={s.users.filter((u) => u.role === "farmer").map((u) => ({ label: X(u.name), v: s.costs.filter((c) => c.userId === u.id && c.kind !== "sale").reduce((a, b) => a + b.tk, 0) })).filter((r) => r.v).sort((a, b) => b.v - a.v)} /></section></div>
      <Btn t="plain" className="noprint" onClick={() => print()}>{L("Print this report", "এই প্রতিবেদন ছাপান")}</Btn></div>
  );
}
