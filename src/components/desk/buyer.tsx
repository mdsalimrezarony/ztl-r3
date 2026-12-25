"use client";
import { useState } from "react";
import { useApp, useRole } from "@/lib/store";
import { closeWant, DEAL, dealAct, postWant, enter, user } from "@/lib/core";
import { BUYERS, crop, CROPS, DISTRICTS, priceNow, MARKETS } from "@/lib/kb";
import type { CropId } from "@/lib/types";
import { Btn, Empty, Field } from "@/components/ui";

export function BuyerDesk() {
  const { s, L, X, act, tk, n, day } = useApp(); useRole("buyer");
  const uid = s.role === "buyer" ? s.userId : "U-21", b = BUYERS.find((x) => x.userId === uid) ?? BUYERS[0]; const [c, setC] = useState<CropId | "">("");
  const mine = s.deals.filter((d) => d.buyerId === b.id), open = mine.filter((d) => d.status === "offered"), rest = mine.filter((d) => d.status !== "offered");
  const soon = s.profiles.filter((p) => b.crops.includes(p.crop) && (!c || p.crop === c));
  const Deal = ({ id }: { id: string }) => {
    const d = s.deals.find((x) => x.id === id)!, f = user(s, d.farmerId)!, cr = crop(d.crop), avg = MARKETS.reduce((a, m) => a + priceNow(cr.id, m), 0) / MARKETS.length;
    return (
      <li className="border-t-4 border-brinjal bg-white p-4"><p className="flex flex-wrap items-baseline justify-between gap-2"><span className="head text-xl">{n(d.qtyKg)} {L("kg", "কেজি")} {X(cr.name)}</span><strong className="tnum text-xl">{tk(d.qtyKg * d.price)}</strong></p>
        <p>{X(f.name)}, {X(DISTRICTS[f.district].name)}. {tk(d.price)} {L("per kg", "প্রতি কেজি")} <span className="text-soft">({L("average market price", "বাজারের গড় দর")} {tk(avg)})</span></p>
        <p className="text-[15px] text-soft">{d.id}, {L("checked by an officer on", "কর্মকর্তা দেখেছেন")} {day(d.createdAt)}. {X(DEAL[d.status])}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {d.status === "offered" && <><Btn t="go" onClick={() => act((x, now) => dealAct(x, d.id, "accepted", now))}>{L("Accept this offer", "প্রস্তাবে রাজি")}</Btn><Btn t="danger" onClick={() => act((x, now) => dealAct(x, d.id, "declined", now))}>{L("Decline", "রাজি নই")}</Btn></>}
          {d.status === "accepted" && <Btn t="go" onClick={() => act((x, now) => dealAct(x, d.id, "paid", now))}>{L("I have paid the farmer", "কৃষককে টাকা দিয়েছি")}</Btn>}
        </div></li>
    );
  };
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl">{L("Buyer desk", "ক্রেতার ডেস্ক")}</h1><p className="text-soft">{L("Every offer here was checked by an extension officer first.", "প্রতিটি প্রস্তাব আগে কৃষি কর্মকর্তা দেখেছেন।")}</p></div>
        <div className="w-full sm:w-72"><Field label={L("Demo buyer", "ডেমো ক্রেতা")}>{(p) => <select {...p} value={uid} onChange={(e) => act((x, now) => enter(x, "buyer", now, e.target.value))}>{BUYERS.map((x) => <option key={x.id} value={x.userId}>{X(x.name)}{s.deals.some((d) => d.buyerId === x.id && d.status === "offered") ? " •" : ""}</option>)}</select>}</Field></div></div>
      <section><h2>{L("Offers to answer", "উত্তর দিতে হবে")}</h2>{open.length ? <ul className="mt-3 space-y-4">{open.map((d) => <Deal key={d.id} id={d.id} />)}</ul> : <div className="mt-3"><Empty t={L("No open offers. New ones arrive after an officer approves a sale.", "খোলা প্রস্তাব নেই। কর্মকর্তা বিক্রি অনুমোদন করলে আসবে।")} /></div>}</section>
      <Wants key={b.id} />
      {rest.length > 0 && <section><h2>{L("Earlier offers", "আগের প্রস্তাব")}</h2><ul className="mt-3 space-y-4">{rest.map((d) => <Deal key={d.id} id={d.id} />)}</ul></section>}
      <section><div className="flex flex-wrap items-end justify-between gap-3"><h2>{L("Farms growing what you buy", "আপনার কেনা ফসল যাঁরা করেন")}</h2><div className="w-48"><Field label={L("Crop", "ফসল")}>{(p) => <select {...p} value={c} onChange={(e) => setC(e.target.value as CropId)}><option value="">{L("All", "সব")}</option>{CROPS.filter((k) => b.crops.includes(k.id)).map((k) => <option key={k.id} value={k.id}>{X(k.name)}</option>)}</select>}</Field></div></div>
        <p className="text-[15px] text-soft">{L("Names stay hidden until a farmer chooses you.", "কৃষক আপনাকে না বাছা পর্যন্ত নাম গোপন থাকে।")}</p>
        {soon.length ? <ul className="mt-3 divide-y divide-line bg-white">{soon.map((p) => <li key={p.id} className="flex flex-wrap justify-between gap-x-4 px-4 py-3"><span><strong>{X(crop(p.crop).name)}</strong>, {X(DISTRICTS[p.district].name)}</span><span className="tnum">{L("about", "প্রায়")} {n(Math.round(p.landDec * crop(p.crop).yieldPerDec))} {L("kg this season", "কেজি এই মৌসুমে")}</span></li>)}</ul> : <Empty t={L("No farms match this crop yet.", "এই ফসলের খামার এখনও নেই।")} />}</section>
    </div>
  );
}
function Wants() {
  const { s, L, X, act, tk, n } = useApp(); const b = BUYERS.find((x) => x.userId === s.userId) ?? BUYERS[0];
  const [c, setC] = useState<CropId>(b.crops[0]), [kg, setKg] = useState("500"), [pr, setPr] = useState(""), [e, setE] = useState("");
  const mine = (s.wants ?? []).filter((w) => w.open && w.buyerId === b.id), usual = Math.round(MARKETS.reduce((a, m) => a + priceNow(c, m), 0) / MARKETS.length);
  return (
    <section className="border-t-4 border-mustard bg-white p-4 sm:p-5"><h2>{L("Tell farmers what you need", "কী দরকার কৃষকদের জানান")}</h2>
      <form className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]" noValidate onSubmit={(ev) => { ev.preventDefault(); const o = act((x, now) => postWant(x, c, Number(kg), Number(pr || usual), now)); setE(o.ok ? "" : X(o.msg)); }}>
        <Field label={L("Crop", "ফসল")}>{(p) => <select {...p} value={c} onChange={(x) => { setC(x.target.value as CropId); setE(""); }}>{CROPS.filter((k) => b.crops.includes(k.id)).map((k) => <option key={k.id} value={k.id}>{X(k.name)}</option>)}</select>}</Field>
        <Field label={L("How many kg", "কত কেজি")}>{(p) => <input {...p} type="number" inputMode="numeric" value={kg} onChange={(x) => { setKg(x.target.value); setE(""); }} />}</Field>
        <Field label={L("Taka per kg", "কেজি প্রতি টাকা")}>{(p) => <input {...p} type="number" inputMode="numeric" value={pr} placeholder={String(usual)} onChange={(x) => { setPr(x.target.value); setE(""); }} />}</Field>
        <Btn type="submit" t="main">{L("Tell farmers", "কৃষকদের জানান")}</Btn>
      </form>
      <p role={e ? "alert" : undefined} className={`mt-2 text-[15px] ${e ? "font-semibold text-chilli" : "text-soft"}`}>{e || L(`Usual price is about Tk ${usual}. Farmers still choose, and an officer still checks.`, `সাধারণ দর প্রায় ${tk(usual)}। কৃষকই বাছবেন, কর্মকর্তাও দেখবেন।`)}</p>
      {mine.length > 0 && <ul className="mt-3 divide-y divide-line border-t border-line">{mine.map((w) => <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span><strong>{n(w.kg)} {L("kg", "কেজি")} {X(crop(w.crop).name)}</strong>, {tk(w.price)} {L("per kg", "প্রতি কেজি")}</span><Btn t="quiet" onClick={() => act((x, now) => closeWant(x, w.id, now))}>{L("I no longer need this", "আর দরকার নেই")}</Btn></li>)}</ul>}
    </section>
  );
}
