"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { early } from "@/lib/early";
import { useApp } from "@/lib/store";
import { ALL } from "@/lib/routes";
import { DEFAULT_RULES, run } from "@/lib/agents";
import { SEED_NOW } from "@/lib/seed";
import { HaatScale } from "@/components/scale";
import { Demo, LinkBtn } from "@/components/ui";
const DEMO = run("My brinjal has holes and worms on 20 decimal, sell in 5 days", { profile: null, prefs: [], rules: DEFAULT_RULES, now: SEED_NOW, papers: [] });

export function Home() {
  const { L, X, n } = useApp(); const r = useRouter(); const [v, setV] = useState(""); const [p, setP] = useState(DEMO.options[0].id);
  useEffect(() => { const x = early("q"); if (x.text) setV(x.text); if (x.pressed) r.push("/app?ask=" + encodeURIComponent(x.text.trim() || ex)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const o = DEMO.options.find((x) => x.id === p)!; const ex = L("My brinjal has holes and worms. I want to sell in 5 days.", "আমার বেগুনে ছিদ্র আর পোকা। ৫ দিনের মধ্যে বিক্রি করতে চাই।");
  const STEPS: [string, string][] = [["Tap “Start with the example”. A brinjal problem is already typed in.", "“উদাহরণ দিয়ে শুরু” চাপুন। বেগুনের সমস্যা আগেই লেখা আছে।"], ["Compare the choices on the scale. Tap one to see it move.", "পাল্লায় পথগুলো তুলনা করুন। একটিতে চাপলে পাল্লা নড়বে।"], ["Send your choice, then open it as the officer.", "পছন্দ পাঠান, তারপর কর্মকর্তা হিসেবে খুলুন।"], ["Approve it. The farmer is told and the log is written.", "অনুমোদন দিন। কৃষক খবর পাবেন, খাতায় লেখা হবে।"]];
  return (
    <div>
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-[clamp(2.3rem,6vw,4.2rem)] font-extrabold">{L("From crop problem to taka in hand", "ফসলের সমস্যা থেকে হাতে টাকা")}</h1>
          <p className="mt-3 max-w-xl text-xl">{L("Say what is happening in your field. KhetHaat shows which safe choice leaves the most money with you, and an extension officer checks it before you act.", "জমিতে কী হচ্ছে বলুন। কোন নিরাপদ পথে আপনার হাতে সবচেয়ে বেশি টাকা থাকে, খেতহাট দেখায়। কাজের আগে কৃষি কর্মকর্তা যাচাই করেন।")}</p>
          <form className="mt-5 flex max-w-xl flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); r.push("/app?ask=" + encodeURIComponent(v.trim() || ex)); }}>
            <label htmlFor="q" className="sr-only">{L("What is happening in your field?", "আপনার জমিতে কী হচ্ছে?")}</label>
            <input id="q" maxLength={600} value={v} onChange={(e) => setV(e.target.value)} placeholder={L("My brinjal has holes and worms…", "আমার বেগুনে ছিদ্র আর পোকা…")} className="min-h-14 min-w-0 flex-1 rounded-lg border-2 border-brinjal bg-white px-4 text-lg" />
            <button type="submit" className="min-h-14 rounded-lg bg-brinjal px-6 text-lg font-bold text-white hover:bg-brinjal2">{L("Ask now", "জিজ্ঞাসা করুন")}</button>
          </form>
          <p className="mt-2 text-[15px] text-soft">{L("Free, no login. English or Bangla.", "বিনা খরচে, লগইন ছাড়া। ইংরেজি বা বাংলা।")}</p>
        </div>
        <div>
          <HaatScale left={{ label: X(DEMO.baseline!.title), v: DEMO.baseline!.net }} right={{ label: X(o.title), v: o.net }} caption={L("Brinjal borer, 20 decimal, selling in 5 days. What stays in your hand.", "বেগুনের পোকা, ২০ শতক, ৫ দিনে বিক্রি। হাতে যা থাকে।")} />
          <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label={L("Put a choice on the scale", "পাল্লায় একটি পথ রাখুন")}>{DEMO.options.map((x) => <button key={x.id} aria-pressed={x.id === p} onClick={() => setP(x.id)} className={`min-h-11 rounded-full border-2 px-3 text-[15px] font-semibold ${x.id === p ? "border-paddy bg-paddy text-white" : "border-brinjal/40 bg-white"}`}>{L({ "KT-01": "Hand removal", "KT-02": "Traps", "KT-03": "Spray" }[x.ref] ?? x.title.en, { "KT-01": "হাতে সরানো", "KT-02": "ফাঁদ", "KT-03": "স্প্রে" }[x.ref] ?? x.title.bn)}</button>)}<Demo /></div>
          {o.blocked && <p className="mt-2 border-l-6 border-chilli bg-chilli2 px-3 py-2 font-semibold text-chilli" role="status">{L("Heaviest, but locked. ", "সবচেয়ে ভারী, তবু বন্ধ। ")}{X(o.blocked)}</p>}
        </div>
      </section>

      <section className="mt-16 grid items-center gap-8 bg-brinjal p-6 text-white sm:p-10 lg:grid-cols-2">
        <div><h2 className="text-3xl">{L("When the city pays Tk 100 for vegetables, the farmer sees Tk 26 to 40", "শহরে ১০০ টাকার সবজিতে কৃষক পান ২৬ থেকে ৪০ টাকা")}</h2><p className="mt-3 text-lg text-white/85">{L("The rest goes to transport, commission, spoilage and informal costs. Advice, prices and loans sit in separate places, so nobody shows the farmer the whole sum.", "বাকিটা যায় পরিবহন, কমিশন, নষ্ট ও নানা খরচে। পরামর্শ, দাম ও ঋণ আলাদা জায়গায়, তাই পুরো হিসাব কেউ দেখায় না।")}</p><p className="mt-3 text-[15px]"><a className="underline" href="https://www.tbsnews.net/node/1396961" target="_blank" rel="noreferrer">{L("Source: The Business Standard, 2026, citing ADB research", "সূত্র: দ্য বিজনেস স্ট্যান্ডার্ড, ২০২৬")}</a></p></div>
        <svg viewBox="0 0 440 190" role="img" aria-label={L("Of 100 taka, 26 to 40 reach the farmer", "১০০ টাকার ২৬ থেকে ৪০ কৃষকের")} className="w-full"><rect x="4" y="30" width="432" height="112" rx="8" fill="#5e2f59" stroke="#fff" strokeWidth="2" /><rect x="4" y="30" width="112" height="112" rx="8" fill="#f4bd17" /><path d="M116 30h61v112h-61z" fill="#f4bd17" opacity=".55" /><path d="M116 22v128M177 22v128" stroke="#fff" strokeWidth="2" strokeDasharray="5 5" /><text x="60" y="95" textAnchor="middle" fontSize="38" fontWeight="800" fill="#3d1a3a" style={{ fontFamily: "var(--font-head)" }}>{n(26)}</text><text x="146" y="93" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-head)" }}>{n(40)}</text><text x="306" y="82" textAnchor="middle" fontSize="19" fill="#fff">{L("transport, commission,", "পরিবহন, কমিশন,")}</text><text x="306" y="106" textAnchor="middle" fontSize="19" fill="#fff">{L("traders, spoilage", "ফড়িয়া, নষ্ট")}</text><text x="4" y="176" fontSize="17" fill="#f4bd17" fontWeight="700">{L("reaches the farmer", "কৃষকের হাতে")}</text></svg>
      </section>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div><h2 className="text-3xl">{L("Try it in 60 seconds", "৬০ সেকেন্ডে দেখুন")}</h2><p className="mt-2 text-lg">{L("Play both the farmer and the officer.", "কৃষক ও কর্মকর্তা দুজনের ভূমিকাই নিন।")}</p><LinkBtn className="mt-5 min-h-14 px-7 text-lg" href={"/app?ask=" + encodeURIComponent(ex)}>{L("Start with the example", "উদাহরণ দিয়ে শুরু")}</LinkBtn></div>
        <ol className="border-l-4 border-mustard">{STEPS.map((x, i) => <li key={i} className="relative pb-5 pl-9 text-lg last:pb-0"><span className="head absolute -left-[19px] grid h-9 w-9 place-items-center rounded-full bg-mustard text-lg">{n(i + 1)}</span>{L(x[0], x[1])}</li>)}</ol>
      </section>

      <section className="mt-16"><h2 className="text-3xl">{L("One request, three people", "এক অনুরোধ, তিন মানুষ")}</h2>
        <div className="mt-5 grid gap-6 border-y-2 border-brinjal py-6 md:grid-cols-3 md:divide-x md:divide-line">{([["/demo-user", "Farmer", "কৃষক", "Asks in plain words, sees the money, keeps costs and dates.", "সহজ কথায় জিজ্ঞাসা করেন, টাকার হিসাব দেখেন, খরচ ও তারিখ রাখেন।"], ["/demo-admin", "Extension officer", "কৃষি কর্মকর্তা", "Checks the reasons, then approves, changes or rejects.", "কারণ দেখে অনুমোদন, বদল বা বাতিল করেন।"], ["/demo-buyer", "Buyer", "ক্রেতা", "Answers checked offers and records payment.", "যাচাই করা প্রস্তাবের উত্তর দেন, টাকা দেওয়া লেখেন।"]] as const).map((x) => <div key={x[0]} className="md:px-6 md:first:pl-0"><h3 className="text-2xl">{L(x[1], x[2])}</h3><p className="mt-1 min-h-14">{L(x[3], x[4])}</p><LinkBtn t="plain" className="mt-3" href={x[0]}>{L("Enter as ", "ঢুকুন: ")}{L(x[1].toLowerCase(), x[2])}</LinkBtn></div>)}</div></section>

      <section className="mt-16"><h2>{L("Every page", "সব পাতা")}</h2><ul className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{ALL.filter((x) => x.href !== "/").map((x) => <li key={x.href} className="border-b border-line"><Link href={x.href} className="block min-h-11 py-2 no-underline hover:bg-white"><strong className="text-brinjal underline">{L(x.en, x.bn)}</strong><span className="block text-[15px] text-soft">{L(x.den, x.dbn)}</span></Link></li>)}</ul></section>
    </div>
  );
}
