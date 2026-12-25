"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { early } from "@/lib/early";
import { useApp } from "@/lib/store";
import { ctxFor, ownFarm, profileOf, submit, withdraw } from "@/lib/core";
import { AGENTS, MAX_TEXT, NEEDS, run } from "@/lib/agents";
import { CROPS, crop, DISTRICTS, PROBLEMS, SIGNS } from "@/lib/kb";
import type { CropId, Fields, Need, Result } from "@/lib/types";
import { Btn, Demo, Field, LinkBtn } from "@/components/ui";
import { Flags, Heard, OptionList, Sure } from "@/components/options";
import { HaatScale } from "@/components/scale";

export const EXAMPLES: { en: string; bn: string; sen: string; sbn: string }[] = [
  { sen: "Sick crop", sbn: "ফসলে রোগ", en: "My brinjal has holes and worms. I want to sell in 5 days.", bn: "আমার বেগুনে ছিদ্র আর পোকা। ৫ দিনের মধ্যে বিক্রি করতে চাই।" },
  { sen: "Sell crop", sbn: "ফসল বিক্রি", en: "I want to sell 400 kg brinjal this week.", bn: "এ সপ্তাহে ৪০০ কেজি বেগুন বিক্রি করতে চাই।" },
  { sen: "What to plant", sbn: "কী লাগাব", en: "What should I plant in December on 30 decimal?", bn: "ডিসেম্বরে ৩০ শতক জমিতে কোন ফসল লাগাব?" },
  { sen: "Loan", sbn: "ঋণ", en: "I need a loan of 25000 taka for seed and fertiliser.", bn: "বীজ ও সারের জন্য ২৫ হাজার টাকা ঋণ দরকার।" },
];
const DKEY = "khethaat-draft";
type Speech = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: () => void; onend: () => void; start: () => void };

export function Ask({ start }: { start?: string | null }) {
  const { s, act, L, X, n, tk, lang, ready } = useApp();
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [ov, setOv] = useState<Partial<Fields>>({});
  const [shown, setShown] = useState(0);
  const [picked, setPicked] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [firstTop, setFirstTop] = useState("");
  const [mic, setMic] = useState(""); const [pic, setPic] = useState(""); const [picErr, setPicErr] = useState("");
  const out = useRef<HTMLDivElement>(null);
  const me = s.users.find((u) => u.id === s.userId), prof = profileOf(s, s.userId);

  /* Keep words typed before the page finished loading. */
  useEffect(() => { if (!ready) return; const e = early("ask"); if (e.text) type(e.text); if (e.pressed && !start) think({}, true, e.text); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  /* A link that carries a sentence shows its choices at once. */
  const auto = useRef(false), timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => { if (ready && start && s.role === "farmer" && !auto.current) { auto.current = true; think({}, true, start); } }); 
  useEffect(() => { if (!ready) return; if (start) setText(start); else { try { setText((v) => v || localStorage.getItem(DKEY) || ""); } catch { /* blocked */ } } }, [ready, start]);
  const type = (v: string) => { setText(v); setErr(""); try { localStorage.setItem(DKEY, v); } catch { /* blocked */ } };
  const think = (over: Partial<Fields>, animate: boolean, body = text) => {
    if (!body.trim()) { setErr(L("Write one sentence about your crop first, or tap an example.", "আগে এক বাক্য লিখুন, বা একটি উদাহরণে চাপুন।")); return; }
    if (body.trim().length > MAX_TEXT) { setErr(L(`This is too long. Please cut ${body.trim().length - MAX_TEXT} letters. Your text is still here.`, `লেখা বেশি বড়। ${n(body.trim().length - MAX_TEXT)} অক্ষর কমান। আপনার লেখা এখানেই আছে।`)); return; }
    setErr(""); setSent(null); setOv(over);
    const r = run(body, ctxFor(s, s.userId, new Date().toISOString(), over));
    const top = r.options.find((o) => !o.blocked)?.id ?? "";
    setRes(r); setPicked(top); if (animate) { setFirstTop(top); }
    if (timer.current) clearInterval(timer.current);
    const quick = !animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (quick) { setShown(9); return; }
    if (timer.current) clearInterval(timer.current);
    setShown(1); let i = 1; const h = setInterval(() => { i++; setShown(i); if (i > r.steps.length) clearInterval(h); }, 380); timer.current = h;
    setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  const talk = () => {
    const W = window as unknown as Record<string, new () => Speech>, R = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!R) { setMic(L("This browser cannot listen. Please type instead.", "এই ব্রাউজার শুনতে পারে না। লিখে জানান।")); return; }
    const r = new R(); r.lang = lang === "bn" ? "bn-BD" : "en-US"; setMic(L("Listening… speak now.", "শুনছি… এখন বলুন।"));
    r.onresult = (e) => { type((text ? text + " " : "") + e.results[0][0].transcript); setMic(""); }; r.onerror = () => setMic(L("Could not hear you. Please type instead.", "শুনতে পাইনি। লিখে জানান।")); r.onend = () => setMic((m) => (m.includes("…") ? "" : m)); r.start();
  };
  const send = () => { const o = act((x, now) => submit(x, text, res!, picked, now, pic || undefined), undefined); if (o.ok) { setSent(o.id!); setPic(""); try { localStorage.removeItem(DKEY); } catch { /* blocked */ } } };
  const addPic = async (f?: File) => {
    setPicErr(""); if (!f) return;
    try {
      if (!f.type.startsWith("image/") || f.size > 15e6) throw new Error("type");
      const b = await createImageBitmap(f), k = Math.min(1, 640 / Math.max(b.width, b.height)), c = document.createElement("canvas");
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height); setPic(c.toDataURL("image/jpeg", 0.6));
    } catch { setPicErr(L("We could not open that file. Choose a photo (JPG or PNG) under 15 MB.", "ফাইলটি খোলা যায়নি। ১৫ এমবির কম একটি ছবি (JPG বা PNG) বাছুন।")); }
  };
  const photo = (
    <div className="my-3">{pic ? <div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={pic} alt={L("Your photo", "আপনার ছবি")} className="h-20 w-20 rounded object-cover" /><Btn t="quiet" onClick={() => setPic("")}>{L("Remove photo", "ছবি বাদ দিন")}</Btn></div> : <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-brinjal underline focus-within:outline-3 focus-within:outline-[#1257a8]"><svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 4h5l2-3h6l2 3h5v13H1z" /><circle cx="11" cy="10" r="4" /></svg>{L("Add a photo for the officer (optional)", "কর্মকর্তার জন্য ছবি দিন (ইচ্ছা হলে)")}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { void addPic(e.target.files?.[0]); e.target.value = ""; }} /></label>}
      <p className={`text-[15px] ${picErr ? "font-semibold text-chilli" : "text-soft"}`} role={picErr ? "alert" : undefined}>{picErr || (pic ? L("The officer will see it. The simulated AI does not read photos.", "কর্মকর্তা ছবিটি দেখবেন। অনুকরণ করা এআই ছবি পড়ে না।") : "")}</p></div>
  );
  const done = res && shown > res.steps.length, opt = res?.options.find((o) => o.id === picked), need = res?.fields.need as Need;
  const speak = () => {
    if (!res || !("speechSynthesis" in window)) return;
    const best = res.options.find((o) => o.id === picked), u = new SpeechSynthesisUtterance([res.diagnosis[0] && X(res.diagnosis[0].name), X(res.message), best && `${X(best.title)}. ${X(best.how)}. ${tk(Math.abs(best.net))}`].filter(Boolean).join(". "));
    u.lang = lang === "bn" ? "bn-BD" : "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u);
    if (lang === "bn" && !speechSynthesis.getVoices().some((v) => v.lang.startsWith("bn"))) setMic(L("", "এই ফোনে বাংলা কণ্ঠ নেই, তাই শোনা নাও যেতে পারে।"));
  };
  return (
    <div className="mt-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <form onSubmit={(e) => { e.preventDefault(); think({}, true); }}>
          <label htmlFor="ask" className="head block text-2xl">{L("What is happening in your field?", "আপনার জমিতে কী হচ্ছে?")}</label>
          <textarea id="ask" rows={3} value={text} onChange={(e) => type(e.target.value)} aria-invalid={!!err} aria-describedby="askh" placeholder={L("Example: my potato leaves have dark wet patches", "যেমন: আমার আলুর পাতায় কালচে ভেজা দাগ")} className={`mt-2 w-full rounded-lg border-2 bg-white p-3 text-lg ${err ? "border-chilli" : "border-brinjal"}`} />
          <p id="askh" role={err ? "alert" : undefined} className={`text-[15px] ${err ? "font-semibold text-chilli" : "text-soft"}`}>{err || L("English, Bangla or both. Say the crop and what you see or want.", "ইংরেজি, বাংলা বা দুটোই। ফসলের নাম আর কী দেখছেন বা চান, লিখুন।")}{text.length > MAX_TEXT - 100 && ` (${n(text.length)}/${n(MAX_TEXT)})`}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" className="min-h-12 w-full rounded-lg bg-brinjal px-6 text-lg font-bold text-white hover:bg-brinjal2 sm:w-auto">{L("Show my choices", "আমার পথগুলো দেখান")}</button>
            <Btn t="plain" onClick={talk}><svg width="16" height="22" viewBox="0 0 16 22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="1" width="6" height="11" rx="3" /><path d="M1 9a7 7 0 0014 0M8 16v5" /></svg>{L("Speak", "মুখে বলুন")}</Btn>
          </div>
          {mic && <p role="status" className="mt-2 text-[15px] font-semibold">{mic}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-[15px] text-soft">{L("Try:", "চেষ্টা করুন:")}</span>{EXAMPLES.map((e) => <button key={e.sen} type="button" onClick={() => { type(L(e.en, e.bn)); think({}, true, L(e.en, e.bn)); }} className="min-h-11 rounded-full border border-brinjal/40 bg-white px-4 text-[16px] font-semibold hover:border-brinjal">{L(e.sen, e.sbn)}</button>)}</div>
        </form>
        <OwnFarm who={me ? X(me.name) : ""} farm={prof ? `${X(crop(prof.crop).name)}, ${n(prof.landDec)} ${L("decimal", "শতক")}, ${X(DISTRICTS[prof.district].name)}` : L("No farm saved yet", "এখনও খামার জমা নেই")} />
      </div>

      {res && (
        <div ref={out} className="mt-8 scroll-mt-20">
          <ol className="flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-3" aria-label={L("Steps taken", "যে ধাপে কাজ হলো")} aria-live="polite">
            {res.steps.slice(0, shown).map((q) => <li key={q.id} className="stepin flex items-start gap-2"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 shrink-0"><circle cx="10" cy="10" r="10" fill="#1b6b3a" /><path d="M5.5 10.5l3 3 6-7" stroke="#fff" strokeWidth="2.2" fill="none" /></svg><span className="text-[15px] leading-snug"><strong>{X(AGENTS[q.id].name)}</strong><span className="block text-soft">{X(q.output)}</span></span></li>)}
            <li className="ml-auto self-center"><Demo /></li>
          </ol>
          {done && (
            <div className="stepin mt-5 space-y-5">
              {res.outcome === "emergency" && <div role="alert" className="rounded-xl bg-chilli p-5 text-white"><h2>{L("A person may be in danger", "একজন মানুষ বিপদে থাকতে পারেন")}</h2><p className="mt-2 text-lg">{X(res.message)}</p><a href="tel:999" className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-white px-6 text-lg font-bold text-chilli">{L("Call 999 now", "এখনই ৯৯৯-এ ফোন করুন")}</a></div>}
              {res.outcome !== "emergency" && res.heard.length > 0 && <section aria-label={L("What we understood", "যা বুঝেছি")}><h2 className="mb-2 text-xl">{L("We understood", "আমরা যা বুঝেছি")}</h2><Heard res={res} />{res.missing.length > 0 && <p className="mt-2 text-chilli">{L("Not said: ", "বলা হয়নি: ")}{res.missing.map(X).join(", ")}. {L("Fix it under “Change something”.", "“কিছু বদলান” অংশে ঠিক করুন।")}</p>}</section>}
              {res.outcome === "ask" && res.ask && <AskMore res={res} go={(o) => think({ ...ov, ...o }, false)} />}
              {res.outcome === "notsure" && <div className="border-l-6 border-mustard bg-mustard2 p-4"><h2 className="text-xl">{L("Not sure", "নিশ্চিত নই")}</h2><p className="mt-1 text-lg">{X(res.message)}</p>{!sent && photo}{!sent && <Btn t="main" className="mt-3" onClick={send}>{L("Ask an officer to look", "কর্মকর্তাকে দেখতে বলুন")}</Btn>}{sent && <Sent id={sent} />}</div>}
              {res.outcome === "ok" && (
                <>
                  <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
                    <div className="space-y-4 lg:order-2">
                      {opt && res.baseline && <HaatScale left={{ label: X(res.baseline.title), v: Math.abs(res.baseline.net) }} right={{ label: X(opt.title), v: Math.abs(opt.net) }} caption={need === "loan" ? L("What the money costs you. Lighter is better.", "টাকার বাড়তি খরচ। হালকা হলে ভালো।") : L("What stays in your hand. Heavier is better.", "হাতে যা থাকে। ভারী হলে ভালো।")} />}
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1"><Sure v={res.confidence} /><button type="button" onClick={speak} className="min-h-11 font-semibold text-brinjal underline">{L("Read aloud", "পড়ে শোনান")}</button></p>
                    </div>
                    <div className="min-w-0 space-y-4">
                      {res.diagnosis[0] && <div><p className="text-soft">{L("This looks like", "মনে হচ্ছে")}</p><h2>{X(res.diagnosis[0].name)}</h2><p className="mt-1">{X(res.diagnosis[0].about)}</p>{res.diagnosis.length > 1 && <p className="mt-1 text-[15px] text-soft">{L("Less likely: ", "কম সম্ভাবনা: ")}{res.diagnosis.slice(1).map((d) => X(d.name)).join(", ")}</p>}</div>}
                      <Flags res={res} />
                      <h2 className="text-xl">{X(res.message)}</h2>
                      {!sent && need === "problem" && photo}
                      <OptionList res={res} need={need} picked={picked} onPick={setPicked} name="opt" />
                      {sent ? <Sent id={sent} /> : (
                        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-mist px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:px-0">
                          <Btn t="go" className="min-h-12 w-full text-lg sm:w-auto" disabled={!opt} onClick={send}>{L("Send my choice to the officer", "আমার পছন্দ কর্মকর্তাকে পাঠান")}</Btn>
                          <p className="mt-1 text-[15px] text-soft">{L("Free. Nothing is bought, sold or sprayed until an officer approves.", "বিনা খরচে। কর্মকর্তা অনুমোদন না দিলে কেনা, বেচা বা স্প্রে কিছুই হবে না।")}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <WhatIf res={res} ov={ov} go={(o) => think(o, false)} top={firstTop} />
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
function Sent({ id }: { id: string }) {
  const { L, act, s } = useApp(); const r = s.reqs.find((x) => x.id === id);
  return (
    <div role="status" className="mt-3 border-l-6 border-paddy bg-paddy2 p-4">
      <p className="head text-xl">{r?.status === "withdrawn" ? L(`${id} is taken back`, `${id} ফেরানো হয়েছে`) : L(`Sent. Your number is ${id}`, `পাঠানো হয়েছে। নম্বর ${id}`)}</p>
      {r?.status !== "withdrawn" && <p className="mt-1">{L("Next: the officer reads it and answers under My requests. You can take it back until then.", "এরপর: কর্মকর্তা পড়ে “আমার অনুরোধ” অংশে উত্তর দেবেন। তার আগে ফিরিয়ে নিতে পারেন।")}</p>}
      <div className="mt-3 flex flex-wrap gap-2"><LinkBtn href={`/admin?r=${id}`}>{L("See it as the officer", "কর্মকর্তা হিসেবে দেখুন")}</LinkBtn><LinkBtn t="plain" href="/app?tab=requests">{L("My requests", "আমার অনুরোধ")}</LinkBtn>{r && ["waiting", "on_hold"].includes(r.status) && <Btn t="quiet" onClick={() => act((x, now) => withdraw(x, id, now))}>{L("Take it back", "ফিরিয়ে নিন")}</Btn>}</div>
    </div>
  );
}
function AskMore({ res, go }: { res: Result; go: (o: Partial<Fields>) => void }) {
  const { X, L } = useApp(); const [sel, setSel] = useState<string[]>([]);
  const f = res.ask!.field, chip = "min-h-12 rounded-full border-2 px-4 font-semibold";
  const c = res.fields.crop, keys = c ? [...new Set(PROBLEMS.filter((p) => p.crops === "any" || p.crops.includes(c)).flatMap((p) => p.signs))] : Object.keys(SIGNS);
  return (
    <div className="border-l-6 border-mustard bg-mustard2 p-4"><h2 className="text-xl">{X(res.ask!.q)}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {f === "crop" && CROPS.map((x) => <button key={x.id} className={`${chip} border-brinjal bg-white hover:bg-mist`} onClick={() => go({ crop: x.id })}>{X(x.name)}</button>)}
        {f === "need" && (Object.keys(NEEDS) as Need[]).map((k) => <button key={k} className={`${chip} border-brinjal bg-white hover:bg-mist`} onClick={() => go({ need: k })}>{X(NEEDS[k])}</button>)}
        {f === "signs" && keys.map((k) => <button key={k} aria-pressed={sel.includes(k)} className={`${chip} ${sel.includes(k) ? "border-paddy bg-paddy text-white" : "border-brinjal bg-white"}`} onClick={() => setSel(sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k])}>{X(SIGNS[k])}</button>)}
      </div>
      {f === "signs" && <Btn className="mt-3" disabled={!sel.length} onClick={() => go({ signs: sel })}>{L("Show my choices", "আমার পথগুলো দেখান")}</Btn>}
    </div>
  );
}
function WhatIf({ res, ov, go, top }: { res: Result; ov: Partial<Fields>; go: (o: Partial<Fields>) => void; top: string }) {
  const { L, X, n } = useApp(); const f = res.fields, need = f.need!;
  const h = (k: string) => Number(res.heard.find((x) => x.key === k)?.value.en.replace(/[^\d.]/g, "") || 0);
  const cur = res.options.find((o) => !o.blocked), was = res.options.find((o) => o.id === top);
  const Range = ({ k, label, v, min, max, step }: { k: keyof Fields; label: string; v: number; min: number; max: number; step: number }) => (
    <div><label htmlFor={"w-" + k} className="flex justify-between font-semibold"><span>{label}</span><span className="tnum">{n(v)}</span></label><input id={"w-" + k} type="range" min={min} max={Math.max(max, v)} step={step} value={v} onChange={(e) => go({ ...ov, [k]: +e.target.value })} className="h-11 w-full accent-[#3d1a3a]" /></div>
  );
  return (
    <section className="border-t-4 border-brinjal bg-white p-4 sm:p-5">
      <h2 className="text-xl">{L("Change something and watch the scale", "কিছু বদলান, পাল্লা দেখুন")}</h2>
      <div className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-3">
        {need !== "loan" && !(need === "sell") && <Range k="landDec" label={L("Land (decimal)", "জমি (শতক)")} v={h("land") || 10} min={1} max={200} step={1} />}
        {need === "sell" && <Range k="qtyKg" label={L("Amount (kg)", "পরিমাণ (কেজি)")} v={h("qty") || 100} min={20} max={3000} step={20} />}
        {need === "problem" && <Range k="days" label={L("Days until you sell", "কত দিনে বিক্রি")} v={f.days ?? 30} min={0} max={30} step={1} />}
        {need === "plant" && <Range k="month" label={L("Planting month (1 to 12)", "লাগানোর মাস (১ থেকে ১২)")} v={f.month && f.month > 0 ? f.month : new Date().getMonth() + 1} min={1} max={12} step={1} />}
        {(need === "loan" || need === "plant") && <Range k="money" label={L("Money (taka)", "টাকা")} v={f.money ?? 20000} min={5000} max={200000} step={5000} />}
        {need === "sell" && <Field label={L("District", "জেলা")}>{(p) => <select {...p} value={f.district ?? ""} onChange={(e) => go({ ...ov, district: e.target.value || null })}><option value="">{L("Saved or guessed", "জমা বা অনুমান")}</option>{Object.entries(DISTRICTS).map(([k, d]) => <option key={k} value={k}>{X(d.name)}</option>)}</select>}</Field>}
        {need === "problem" && <Field label={L("How much is affected?", "কতটা আক্রান্ত?")}>{(p) => <select {...p} value={f.many === true ? "m" : f.many === false ? "f" : ""} onChange={(e) => go({ ...ov, many: e.target.value === "m" ? true : e.target.value === "f" ? false : null })}><option value="f">{L("A few plants", "কয়েকটি গাছ")}</option><option value="">{L("Some of the field", "জমির কিছু অংশ")}</option><option value="m">{L("Most of the field", "জমির বেশির ভাগ")}</option></select>}</Field>}
      </div>
      <p className="mt-3 font-semibold" aria-live="polite">{cur && was && cur.id !== was.id ? L(`Best fit changed from “${was.title.en}” to “${cur.title.en}”.`, `সবচেয়ে মানানসই পথ “${was.title.bn}” থেকে “${cur.title.bn}” হয়েছে।`) : cur ? L(`Best fit is still “${cur.title.en}”.`, `এখনও সবচেয়ে মানানসই “${cur.title.bn}”।`) : L("Every choice is locked with these numbers.", "এই সংখ্যায় সব পথ বন্ধ।")}</p>
    </section>
  );
}
function OwnFarm({ who, farm }: { who: string; farm: string }) {
  const { L, X, act } = useApp(); const [open, setOpen] = useState(false); const [c, setC] = useState<CropId>("rice"); const [land, setLand] = useState("33"); const [d, setD] = useState("dhaka"); const [e, setE] = useState("");
  return (
    <aside className="self-start border-l-4 border-mustard bg-white p-4">
      <p className="font-semibold">{who}</p><p className="text-[15px] text-soft">{farm}</p>
      {!open ? <button onClick={() => setOpen(true)} className="mt-1 min-h-11 text-left font-semibold text-brinjal underline">{L("Use my own situation", "আমার নিজের অবস্থা দিন")}</button> : (
        <form className="mt-3 space-y-3" onSubmit={(ev) => { ev.preventDefault(); const o = act((x, now) => ownFarm(x, c, Number(land), d, now)); if (o.ok) { setOpen(false); setE(""); } else setE(X(o.msg)); }}>
          <Field label={L("1. Your main crop", "১. আপনার প্রধান ফসল")}>{(p) => <select {...p} value={c} onChange={(x) => setC(x.target.value as CropId)}>{CROPS.map((k) => <option key={k.id} value={k.id}>{X(k.name)}</option>)}</select>}</Field>
          <Field label={L("2. Land in decimal", "২. জমি কত শতক")} hint={L("1 bigha is about 33", "১ বিঘা প্রায় ৩৩ শতক")} error={e}>{(p) => <input {...p} inputMode="decimal" type="number" value={land} onChange={(x) => setLand(x.target.value)} />}</Field>
          <Field label={L("3. Your district", "৩. আপনার জেলা")}>{(p) => <select {...p} value={d} onChange={(x) => setD(x.target.value)}>{Object.entries(DISTRICTS).map(([k, v]) => <option key={k} value={k}>{X(v.name)}</option>)}</select>}</Field>
          <div className="flex gap-2"><button type="submit" className="min-h-11 rounded-lg bg-brinjal px-4 font-semibold text-white">{L("Start", "শুরু")}</button><Btn t="quiet" onClick={() => setOpen(false)}>{L("Cancel", "বাতিল")}</Btn></div>
        </form>
      )}
      <Link href="/app?tab=memory" className="mt-1 flex min-h-11 items-center text-[15px] text-brinjal underline">{L("What we remember about you", "আপনার সম্পর্কে যা মনে রাখি")}</Link>
    </aside>
  );
}
