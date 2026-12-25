"use client";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { enter } from "@/lib/core";
import type { Role } from "@/lib/types";
import { Btn } from "@/components/ui";
const D = {
  farmer: { h: ["Enter as a farmer", "কৃষক হিসেবে ঢুকুন"], who: ["Rahima Khatun grows brinjal on 20 decimal in Bogura.", "রহিমা খাতুন বগুড়ায় ২০ শতকে বেগুন চাষ করেন।"], can: [["Describe a problem and compare choices in taka", "সমস্যা বলুন, টাকায় পথ তুলনা করুন"], ["Send a choice and follow the officer’s answer", "পছন্দ পাঠিয়ে কর্মকর্তার উত্তর দেখুন"], ["Keep costs, dates and loan papers together", "খরচ, তারিখ ও ঋণের কাগজ একসঙ্গে রাখুন"]], b: ["Open my farm", "আমার খামার খুলুন"], to: "/app", id: "U-01" },
  officer: { h: ["Enter as an extension officer", "কৃষি কর্মকর্তা হিসেবে ঢুকুন"], who: ["Nasrin Sultana checks farmer requests in Bogura.", "নাসরিন সুলতানা বগুড়ায় কৃষকের অনুরোধ দেখেন।"], can: [["Approve, change, question or reject a choice", "অনুমোদন, বদল, প্রশ্ন বা বাতিল করুন"], ["See held and fast-spreading cases first", "থামানো ও দ্রুত ছড়ানো বিষয় আগে দেখুন"], ["Adjust how choices are ranked", "ক্রম সাজানোর নিয়ম বদলান"]], b: ["Open the officer desk", "কর্মকর্তার ডেস্ক খুলুন"], to: "/admin", id: "U-11" },
  buyer: { h: ["Enter as a buyer", "ক্রেতা হিসেবে ঢুকুন"], who: ["Dokkhin Agro Traders buys vegetables near Jashore.", "দক্ষিণ এগ্রো ট্রেডার্স যশোরের কাছে সবজি কেনে।"], can: [["Accept or decline offers an officer has checked", "কর্মকর্তার দেখা প্রস্তাবে উত্তর দিন"], ["Record payment so the farmer’s books update", "টাকা দেওয়া লিখুন, কৃষকের খাতা হালনাগাদ হবে"], ["See which farms grow what you buy", "কে আপনার ফসল করেন দেখুন"]], b: ["Open the buyer desk", "ক্রেতার ডেস্ক খুলুন"], to: "/buyer", id: "U-25" },
};
export function DemoEnter({ role }: { role: Role }) {
  const { L, act } = useApp(), r = useRouter(), d = D[role];
  return <div className="max-w-2xl"><h1>{L(d.h[0], d.h[1])}</h1><p className="mt-4 text-xl">{L(d.who[0], d.who[1])}</p><Btn className="mt-6 min-h-14 px-8 text-xl" onClick={() => { act((x, now) => enter(x, role, now, d.id)); r.push(d.to); }}>{L(d.b[0], d.b[1])}</Btn><h2 className="mt-10">{L("What you can do", "যা করতে পারবেন")}</h2><ul className="mt-3 divide-y divide-line border-y border-line">{d.can.map((c) => <li key={c[0]} className="py-3 text-lg">{L(c[0], c[1])}</li>)}</ul><p className="mt-6 text-soft">{L("This person is fictional. No password is needed because role switching here is a demo, not a real login.", "এই ব্যক্তি কাল্পনিক। এখানে ভূমিকা বদল ডেমো, আসল লগইন নয়, তাই পাসওয়ার্ড লাগে না।")}</p></div>;
}
