import { DEFAULT_RULES, run } from "./agents";
import { addCost, ctxFor, dealAct, decide, finish, submit, writeDraft, withdraw, type Out, taskDone, postWant } from "./core";
import type { Cost, CropId, Role, State, T } from "./types";
const t = (en: string, bn: string): T => ({ en, bn });
export const SEED_NOW = "2026-12-25T03:00:00.000Z";
const at = (daysAgo: number, h = 0) => new Date(new Date(SEED_NOW).getTime() - daysAgo * 864e5 + h * 36e5).toISOString();

export function seed(): State {
  const F: [string, string, string, string, CropId, number, string[]][] = [
    ["U-01", "Rahima Khatun", "রহিমা খাতুন", "bogura", "brinjal", 20, ["nid", "phone", "costs"]], ["U-02", "Jamal Mia", "জামাল মিয়া", "rangpur", "potato", 66, ["nid", "land", "phone", "costs", "sale"]],
    ["U-03", "Shefali Rani", "শেফালী রানী", "jashore", "tomato", 15, ["nid", "group"]], ["U-04", "Kader Ali", "কাদের আলী", "rajshahi", "rice", 99, ["nid", "land"]],
    ["U-05", "Mina Begum", "মিনা বেগম", "cumilla", "chilli", 12, ["nid", "phone", "group"]], ["U-06", "Sujon Barman", "সুজন বর্মন", "dinajpur", "maize", 80, ["nid"]],
    ["U-07", "Anwara Bibi", "আনোয়ারা বিবি", "faridpur", "onion", 33, ["nid", "phone"]], ["U-08", "Tapan Das", "তপন দাস", "tangail", "mustard", 50, ["nid", "land", "phone"]],
    ["U-31", "Bilkis Ara", "বিলকিস আরা", "dinajpur", "potato", 40, ["nid"]], ["U-32", "Haru Mondol", "হারু মন্ডল", "bogura", "potato", 25, ["nid", "phone"]], ["U-33", "Rokeya Parvin", "রোকেয়া পারভীন", "pabna", "rice", 60, ["nid", "group"]],
    ["U-34", "Nimai Sarkar", "নিমাই সরকার", "bogura", "rice", 45, ["nid"]], ["U-35", "Salma Akter", "সালমা আক্তার", "rajshahi", "brinjal", 18, ["phone"]], ["U-36", "Dulal Sheikh", "দুলাল শেখ", "manikganj", "onion", 30, ["nid", "land"]],
  ];
  let s: State = {
    v: 1, seq: 0, lang: "en", role: "farmer", userId: "U-01", farmerId: "U-01", memoryOn: true, reqs: [], deals: [], costs: [], tasks: [], drafts: [], prefs: [], notes: [], audit: [], reports: [], rules: structuredClone(DEFAULT_RULES),
    users: [
      ...F.map(([id, en, bn, d]) => ({ id, name: t(en, bn), role: "farmer" as Role, district: d, about: t("Demo farmer", "ডেমো কৃষক"), createdAt: at(40) })),
      { id: "U-11", name: t("Nasrin Sultana", "নাসরিন সুলতানা"), role: "officer", district: "bogura", about: t("Extension officer", "কৃষি সম্প্রসারণ কর্মকর্তা"), createdAt: at(60) },
      { id: "U-12", name: t("Habib Rahman", "হাবিব রহমান"), role: "officer", district: "rangpur", about: t("Extension officer", "কৃষি সম্প্রসারণ কর্মকর্তা"), createdAt: at(60) },
      ...([["U-21", "Shobuj Fresh Foods", "সবুজ ফ্রেশ ফুডস", "bogura"], ["U-22", "Nodi Rice Mill", "নদী রাইস মিল", "bogura"], ["U-23", "Dhaka Kitchen Supply", "ঢাকা কিচেন সাপ্লাই", "dhaka"], ["U-24", "Golden Seed Oil Mill", "গোল্ডেন সরিষা তেল মিল", "tangail"], ["U-25", "Dokkhin Agro Traders", "দক্ষিণ এগ্রো ট্রেডার্স", "jashore"], ["U-26", "Uttor Cold Store", "উত্তর হিমাগার", "rangpur"], ["U-27", "Purbo Basket Co-op", "পূর্ব বাস্কেট সমবায়", "cumilla"]] as const).map(([id, en, bn, d]) => ({ id, name: t(en, bn), role: "buyer" as Role, district: d, about: t("Demo buyer", "ডেমো ক্রেতা"), createdAt: at(50) })),
    ],
    profiles: F.map(([id, , , d, c, l], i) => ({ id: `F-${String(i + 1).padStart(2, "0")}`, userId: id, crop: c, landDec: l, district: d, own: true, createdAt: at(40) })),
    papers: Object.fromEntries(F.map(([id, , , , , , p]) => [id, p])),
  };
  const as = (role: Role, uid: string) => { s.role = role; s.userId = uid; };
  const go = (o: Out) => { if (!o.ok) throw new Error("seed: " + o.msg.en); s = o.s; return o.id!; };
  const ask = (uid: string, text: string, when: string, pick = 0) => { as("farmer", uid); const r = run(text, ctxFor(s, uid, when)); const ok = r.options.filter((o) => !o.blocked); return go(submit(s, text, r, ok[pick]?.id ?? "", when)); };
  const officer = (id: string, act: "approve" | "reject" | "ask", when: string, note = "", opt?: string) => { as("officer", "U-11"); return go(decide(s, id, act, when, opt, note)); };
  const buyer = (uid: string, reqId: string, to: "accepted" | "declined" | "paid", when: string) => { as("buyer", uid); go(dealAct(s, s.deals.find((d) => d.reqId === reqId)!.id, to, when)); };

  const cost = (uid: string, crop: CropId, kind: Cost["kind"], tk: number, d: number, note: string) => { as("farmer", uid); go(addCost(s, { crop, kind, tk, date: at(d).slice(0, 10), note }, at(d))); };
  cost("U-01", "brinjal", "seed", 1800, 62, "Seedlings"); cost("U-01", "brinjal", "fertiliser", 4200, 50, "Compost and urea"); cost("U-01", "brinjal", "labour", 5400, 44, "Weeding, 3 people"); cost("U-01", "brinjal", "water", 1500, 30, "Pump rent"); cost("U-01", "brinjal", "medicine", 1250, 21, "Traps"); cost("U-01", "brinjal", "sale", 14600, 12, "First picking");
  cost("U-02", "potato", "seed", 32000, 40, "Seed potato"); cost("U-02", "potato", "fertiliser", 21500, 38, "Base fertiliser"); cost("U-02", "potato", "labour", 14000, 20, "Earthing up");
  cost("U-07", "onion", "seed", 21000, 25, "Seedlings"); cost("U-07", "onion", "labour", 9800, 18, "Planting"); cost("U-07", "onion", "water", 6900, 8, "Extra watering");

  /* one or more records for every status */
  let id = ask("U-01", "Want to sell 300 kg brinjal within 3 days", at(14)); officer(id, "approve", at(13.8)); buyer("U-21", id, "accepted", at(13.5)); buyer("U-21", id, "paid", at(12.4));
  id = ask("U-08", "Tiny insects on my mustard flowers and sticky leaves, few plants", at(11)); officer(id, "approve", at(10.7), "Good first step. Look again in 4 days."); as("farmer", "U-08"); go(finish(s, id, at(8)));
  id = ask("U-06", "My maize leaves are yellow and growth is slow", at(9)); officer(id, "reject", at(8.6), "Your soil test shows enough nitrogen. Check the water first.");
  id = ask("U-05", "মরিচের পাতা কোঁকড়ানো আর সাদা মাছি দেখা যাচ্ছে", at(7)); officer(id, "approve", at(6.7));
  id = ask("U-04", "Need a loan of 50000 taka for boro rice", at(6)); officer(id, "ask", at(5.6), "Is the land in your name, or do you lease it?");
  id = ask("U-07", "Which crop should I plant in December with 40000 taka?", at(5)); as("farmer", "U-07"); go(withdraw(s, id, at(4.9)));
  id = ask("U-03", "I want to sell 180 kg tomato in 2 days", at(4)); officer(id, "approve", at(3.7));
  id = ask("U-01", "Which crop can I plant in December on 12 decimal with 8000 taka?", at(3.2)); officer(id, "approve", at(3), "Good for your second plot. Start with the seedbed.");
  as("farmer", "U-01"); go(writeDraft(s, id, "en", at(2.9))); go(taskDone(s, s.tasks.filter((k) => k.userId === "U-01").sort((a, b) => (a.date < b.date ? -1 : 1))[0].id, at(2)));
  id = ask("U-02", "Potato leaves have dark wet patches and some rot, 66 decimal", at(2.4)); officer(id, "approve", at(2.2), "Fog is forecast. Start tomorrow morning.", undefined);
  id = ask("U-02", "I want to sell 2 ton potato from Rangpur", at(2)); officer(id, "approve", at(1.8)); buyer(s.deals[0].buyerId === "KB-06" ? "U-26" : s.users.find((u) => u.role === "buyer")!.id, id, "accepted", at(1.5));
  id = ask("U-35", "I want to sell 250 kg brinjal this week", at(1.4)); officer(id, "approve", at(1.2));
  as("buyer", "U-21"); go(postWant(s, "tomato", 400, 30, at(1.15)));
  id = ask("U-06", "Need 150000 taka loan for maize", at(1.1));
  id = ask("U-04", "বোরো ধানের গোড়ায় ফড়িং আর পাতা শুকিয়ে যাচ্ছে", at(0.8));
  id = ask("U-05", "The dealer gave me furadan for worms in chilli, holes in fruit", at(0.5));
  id = ask("U-07", "Onion leaves have purple marks and tips are drying", at(0.3));
  id = ask("U-01", "My brinjal has holes and worms, and tips droop. I want to sell in 5 days", at(0.1));
  as("farmer", "U-02"); go(writeDraft(s, s.reqs.find((r) => r.userId === "U-02" && r.need === "sell")!.id, "en", at(1)));
  s.reports.push({ id: "P-01", userId: "U-07", crop: "onion", marketId: "KM-04", price: 71, at: at(1), odd: false }, { id: "P-02", userId: "U-04", crop: "rice", marketId: "KM-03", price: 31, at: at(2), odd: false });
  s.prefs.push({ id: "M-01", userId: "U-01", key: "near", on: true, source: "you", createdAt: at(15) });
  s.notes.forEach((n) => { if (n.at < at(2)) n.read = true; });
  s.role = "farmer"; s.userId = "U-01"; s.farmerId = "U-01";
  return s;
}
