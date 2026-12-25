import type { Buyer, Crop, CropId, Loan, Market, Problem, Rule, T, Treatment } from "./types";
const t = (en: string, bn: string): T => ({ en, bn });

/* All prices, yields, costs and waiting days are demo values for teaching the idea. The product label and the officer always win. */
export const CROPS: Crop[] = [
  { id: "rice", kb: "KC-01", name: t("Boro rice", "বোরো ধান"), yieldPerDec: 24, basePrice: 32, costPerDec: 480, days: 145, sow: [12, 1, 2], spoil: 0.002, risk: 1, needs: t("Needs steady water", "নিয়মিত পানি লাগে"), steps: [{ day: 0, t: t("Prepare the seedbed", "বীজতলা তৈরি করুন") }, { day: 38, t: t("Move seedlings to the field", "চারা জমিতে রোপণ করুন") }, { day: 55, t: t("First top-up of urea", "প্রথম দফা ইউরিয়া দিন") }, { day: 90, t: t("Check for blast and hoppers", "ব্লাস্ট ও ফড়িং দেখুন") }, { day: 145, t: t("Harvest when 80% is golden", "৮০% সোনালি হলে কাটুন") }] },
  { id: "brinjal", kb: "KC-02", name: t("Brinjal", "বেগুন"), yieldPerDec: 110, basePrice: 34, costPerDec: 1500, days: 120, sow: [9, 10, 11, 1, 2], spoil: 0.05, risk: 3, needs: t("Needs checking twice a week", "সপ্তাহে দুবার দেখতে হয়"), steps: [{ day: 0, t: t("Sow in the nursery", "নার্সারিতে বীজ বুনুন") }, { day: 35, t: t("Plant out seedlings", "চারা রোপণ করুন") }, { day: 50, t: t("Hang borer traps", "পোকার ফাঁদ ঝোলান") }, { day: 85, t: t("First picking", "প্রথম তোলা") }, { day: 120, t: t("Main picking", "মূল তোলা") }] },
  { id: "potato", kb: "KC-03", name: t("Potato", "আলু"), yieldPerDec: 95, basePrice: 22, costPerDec: 1150, days: 90, sow: [11, 12], spoil: 0.01, risk: 2, needs: t("Needs cool, dry weather", "ঠান্ডা ও শুকনো আবহাওয়া লাগে"), steps: [{ day: 0, t: t("Plant healthy seed potato", "সুস্থ বীজ আলু লাগান") }, { day: 30, t: t("Raise soil around plants", "গোড়ায় মাটি তুলে দিন") }, { day: 40, t: t("Check for late blight on foggy days", "কুয়াশার দিনে মড়ক দেখুন") }, { day: 90, t: t("Harvest and dry in shade", "তুলে ছায়ায় শুকান") }] },
  { id: "tomato", kb: "KC-04", name: t("Tomato", "টমেটো"), yieldPerDec: 130, basePrice: 28, costPerDec: 1800, days: 110, sow: [10, 11, 12], spoil: 0.08, risk: 3, needs: t("Needs stakes and quick sale", "খুঁটি ও দ্রুত বিক্রি লাগে"), steps: [{ day: 0, t: t("Sow in the nursery", "নার্সারিতে বীজ বুনুন") }, { day: 28, t: t("Plant out and stake", "চারা রোপণ ও খুঁটি দিন") }, { day: 60, t: t("Check leaves underneath", "পাতার নিচে দেখুন") }, { day: 85, t: t("First picking", "প্রথম তোলা") }] },
  { id: "chilli", kb: "KC-05", name: t("Green chilli", "কাঁচা মরিচ"), yieldPerDec: 38, basePrice: 68, costPerDec: 1050, days: 105, sow: [10, 11, 12, 1], spoil: 0.05, risk: 2, needs: t("Needs well-drained soil", "পানি জমে না এমন জমি লাগে"), steps: [{ day: 0, t: t("Sow in the nursery", "নার্সারিতে বীজ বুনুন") }, { day: 32, t: t("Plant out seedlings", "চারা রোপণ করুন") }, { day: 60, t: t("Look for curled leaves", "পাতা কোঁকড়ানো দেখুন") }, { day: 80, t: t("First picking", "প্রথম তোলা") }] },
  { id: "onion", kb: "KC-06", name: t("Onion", "পেঁয়াজ"), yieldPerDec: 46, basePrice: 52, costPerDec: 1100, days: 110, sow: [11, 12, 1], spoil: 0.01, risk: 2, needs: t("Needs weeding and dry storage", "নিড়ানি ও শুকনো গুদাম লাগে"), steps: [{ day: 0, t: t("Plant seedlings", "চারা লাগান") }, { day: 25, t: t("First weeding", "প্রথম নিড়ানি") }, { day: 55, t: t("Check for purple spots", "বেগুনি দাগ দেখুন") }, { day: 110, t: t("Harvest when tops fall", "পাতা হেলে পড়লে তুলুন") }] },
  { id: "maize", kb: "KC-07", name: t("Maize", "ভুট্টা"), yieldPerDec: 36, basePrice: 30, costPerDec: 520, days: 140, sow: [11, 12, 1], spoil: 0.002, risk: 1, needs: t("Needs little daily work", "রোজ কম কাজ লাগে"), steps: [{ day: 0, t: t("Sow in lines", "সারিতে বীজ বুনুন") }, { day: 30, t: t("First urea and earthing up", "ইউরিয়া ও মাটি তোলা") }, { day: 45, t: t("Check the leaf centre for worms", "পাতার মাঝে পোকা দেখুন") }, { day: 140, t: t("Harvest when husks are dry", "খোসা শুকালে তুলুন") }] },
  { id: "mustard", kb: "KC-08", name: t("Mustard", "সরিষা"), yieldPerDec: 6.2, basePrice: 88, costPerDec: 210, days: 85, sow: [10, 11], spoil: 0.002, risk: 1, needs: t("Needs little water", "কম পানি লাগে"), steps: [{ day: 0, t: t("Sow after Aman harvest", "আমন কাটার পর বুনুন") }, { day: 25, t: t("One light watering", "একবার হালকা সেচ") }, { day: 45, t: t("Check flowers for aphids", "ফুলে জাব পোকা দেখুন") }, { day: 85, t: t("Harvest in the morning", "সকালে কাটুন") }] },
];
export const crop = (id: CropId) => CROPS.find((c) => c.id === id)!;

export const SIGNS: Record<string, T> = {
  holes: t("holes", "ছিদ্র"), worms: t("worms or caterpillars", "পোকা বা কীড়া"), tipwilt: t("drooping tips", "ডগা ঢলে পড়া"), wilt: t("whole plant wilting", "পুরো গাছ ঢলে পড়া"),
  spots: t("spots on leaves", "পাতায় দাগ"), wet: t("wet dark patches", "ভেজা কালচে দাগ"), rot: t("rotting", "পচন"), yellow: t("yellow leaves", "হলুদ পাতা"), curl: t("curled leaves", "কোঁকড়ানো পাতা"),
  tiny: t("tiny insects", "ছোট ছোট পোকা"), hopper: t("hoppers at the base", "গোড়ায় ফড়িং"), dry: t("drying or browning", "শুকিয়ে যাওয়া"), dead: t("dead centre shoots", "মাঝের ডগা মরা"), stunt: t("slow growth", "কম বাড়া"), sticky: t("sticky leaves", "আঠালো পাতা"), purple: t("purple marks", "বেগুনি দাগ"),
};

export const PROBLEMS: Problem[] = [
  { id: "KP-01", crops: ["brinjal"], name: t("Shoot and fruit borer", "ডগা ও ফল ছিদ্রকারী পোকা"), signs: ["holes", "worms", "tipwilt"], loss: 0.55, urgent: false, about: t("A caterpillar that bores into tips and fruit.", "কীড়া ডগা ও ফলের ভেতরে ঢুকে খায়।") },
  { id: "KP-02", crops: ["rice"], name: t("Rice blast", "ধানের ব্লাস্ট রোগ"), signs: ["spots", "dry", "rot"], loss: 0.4, urgent: true, about: t("A fungus that leaves eye-shaped spots and can break the neck of the panicle.", "ছত্রাক রোগ, পাতায় চোখের মতো দাগ হয়, শীষের গোড়া ভাঙতে পারে।") },
  { id: "KP-03", crops: ["potato", "tomato"], name: t("Late blight", "মড়ক রোগ (লেট ব্লাইট)"), signs: ["wet", "spots", "rot", "dry"], loss: 0.6, urgent: true, about: t("Spreads very fast in cold fog. Dark wet patches appear on leaves.", "ঠান্ডা কুয়াশায় খুব দ্রুত ছড়ায়। পাতায় ভেজা কালচে দাগ হয়।") },
  { id: "KP-04", crops: ["rice"], name: t("Brown planthopper", "বাদামি গাছফড়িং"), signs: ["hopper", "dry", "sticky", "yellow"], loss: 0.45, urgent: true, about: t("Insects suck sap at the base and leave round burnt patches.", "গোড়ায় রস চুষে গোল পোড়া দাগের মতো করে।") },
  { id: "KP-05", crops: ["rice"], name: t("Stem borer", "মাজরা পোকা"), signs: ["dead", "worms", "holes"], loss: 0.25, urgent: false, about: t("A caterpillar inside the stem kills the centre shoot.", "কাণ্ডের ভেতরের কীড়া মাঝের ডগা মেরে ফেলে।") },
  { id: "KP-06", crops: ["chilli", "tomato"], name: t("Leaf curl from thrips or whitefly", "থ্রিপস বা সাদা মাছির পাতা কোঁকড়ানো"), signs: ["curl", "tiny", "yellow", "stunt"], loss: 0.4, urgent: false, about: t("Tiny insects suck leaves and carry a virus.", "ছোট পোকা পাতার রস খায় ও ভাইরাস ছড়ায়।") },
  { id: "KP-07", crops: "any", name: t("Lack of nitrogen", "নাইট্রোজেনের অভাব"), signs: ["yellow", "stunt"], loss: 0.25, urgent: false, about: t("Older leaves turn pale yellow first and growth is slow.", "পুরোনো পাতা আগে হলুদ হয়, গাছ কম বাড়ে।") },
  { id: "KP-08", crops: ["onion"], name: t("Purple blotch", "পার্পল ব্লচ (বেগুনি দাগ)"), signs: ["purple", "spots", "dry"], loss: 0.35, urgent: false, about: t("Purple marks on onion leaves that dry from the tip.", "পেঁয়াজ পাতায় বেগুনি দাগ, আগা থেকে শুকায়।") },
  { id: "KP-09", crops: ["tomato", "chilli"], name: t("Fruit borer", "ফল ছিদ্রকারী পোকা"), signs: ["holes", "worms"], loss: 0.4, urgent: false, about: t("Caterpillars bore into green fruit.", "কীড়া কাঁচা ফলে ছিদ্র করে।") },
  { id: "KP-10", crops: ["maize"], name: t("Fall armyworm", "ফল আর্মিওয়ার্ম"), signs: ["holes", "worms"], loss: 0.35, urgent: true, about: t("Worms in the leaf centre leave ragged holes and sawdust.", "পাতার মাঝে কীড়া, ছেঁড়া ছিদ্র ও গুঁড়া দেখা যায়।") },
  { id: "KP-11", crops: ["mustard"], name: t("Mustard aphid", "সরিষার জাব পোকা"), signs: ["tiny", "sticky", "curl"], loss: 0.35, urgent: false, about: t("Clusters of tiny insects on flowers and stems.", "ফুল ও ডাঁটায় ছোট পোকার দল।") },
  { id: "KP-12", crops: ["brinjal", "tomato", "potato", "chilli"], name: t("Bacterial wilt", "ব্যাকটেরিয়াজনিত ঢলে পড়া"), signs: ["wilt", "rot"], loss: 0.5, urgent: true, about: t("Green plants collapse suddenly. It stays in the soil.", "সবুজ গাছ হঠাৎ ঢলে পড়ে। মাটিতে থেকে যায়।") },
  { id: "KP-13", crops: "any", name: t("Too little water", "পানির অভাব"), signs: ["dry", "wilt"], loss: 0.3, urgent: false, about: t("Leaves dry from the edge and soil is cracked.", "পাতার কিনারা শুকায়, মাটি ফাটে।") },
];

export const TREATS: Treatment[] = [
  { id: "KT-01", problems: ["KP-01", "KP-09"], kind: "hand", name: t("Cut and bury damaged tips and fruit", "আক্রান্ত ডগা ও ফল কেটে মাটিচাপা দিন"), how: t("Twice a week, collect every damaged tip and fruit and bury them deep.", "সপ্তাহে দুবার সব আক্রান্ত ডগা ও ফল তুলে গভীরে পুঁতে দিন।"), costPerDec: 14, effect: 0.55, waitDays: 0 },
  { id: "KT-02", problems: ["KP-01", "KP-09", "KP-10"], kind: "natural", name: t("Scent traps plus hand picking", "গন্ধ ফাঁদ ও হাতে পোকা তোলা"), how: t("Hang one trap for about every 3 decimal and remove damaged parts.", "প্রায় ৩ শতকে একটি ফাঁদ ঝোলান, আক্রান্ত অংশ তুলে ফেলুন।"), costPerDec: 32, effect: 0.72, waitDays: 0 },
  { id: "KT-03", problems: ["KP-01", "KP-09", "KP-10", "KP-06"], kind: "chemical", name: t("Spinosad spray plus removal", "স্পিনোস্যাড স্প্রে ও আক্রান্ত অংশ সরানো"), how: t("The officer confirms the product and amount. Wear a mask, gloves and long sleeves.", "পণ্য ও মাত্রা কর্মকর্তা ঠিক করবেন। মাস্ক, গ্লাভস ও লম্বা হাতা পরুন।"), costPerDec: 48, effect: 0.86, waitDays: 7 },
  { id: "KT-04", problems: ["KP-02"], kind: "chemical", name: t("Tricyclazole spray", "ট্রাইসাইক্লাজল স্প্রে"), how: t("The officer confirms the product and amount. Spray in the late afternoon.", "পণ্য ও মাত্রা কর্মকর্তা ঠিক করবেন। বিকেলে স্প্রে করুন।"), costPerDec: 26, effect: 0.82, waitDays: 21 },
  { id: "KT-05", problems: ["KP-02"], kind: "hand", name: t("Remove sick plants and pause urea", "আক্রান্ত গাছ তুলুন, ইউরিয়া বন্ধ রাখুন"), how: t("Pull up and bury the few sick plants. Keep water standing. Stop urea for now.", "অল্প আক্রান্ত গাছ তুলে পুঁতে দিন। জমিতে পানি রাখুন। আপাতত ইউরিয়া দেবেন না।"), costPerDec: 8, effect: 0.45, waitDays: 0 },
  { id: "KT-06", problems: ["KP-03", "KP-08"], kind: "chemical", name: t("Mancozeb protective spray", "ম্যানকোজেব প্রতিরোধী স্প্রে"), how: t("The officer confirms the product and amount. Cover both sides of the leaves.", "পণ্য ও মাত্রা কর্মকর্তা ঠিক করবেন। পাতার দুই পাশেই স্প্রে করুন।"), costPerDec: 30, effect: 0.78, waitDays: 10 },
  { id: "KT-07", problems: ["KP-03", "KP-08", "KP-12"], kind: "hand", name: t("Remove sick plants and stop watering", "আক্রান্ত গাছ সরান, সেচ বন্ধ রাখুন"), how: t("Take sick plants out of the field and bury them. Do not water until leaves are dry.", "আক্রান্ত গাছ জমি থেকে সরিয়ে পুঁতে দিন। পাতা না শুকানো পর্যন্ত সেচ দেবেন না।"), costPerDec: 12, effect: 0.42, waitDays: 0 },
  { id: "KT-08", problems: ["KP-04"], kind: "hand", name: t("Drain the field and open the rows", "পানি বের করে সারি ফাঁকা করুন"), how: t("Drain for 5 to 7 days and part the rows so sun reaches the base.", "৫ থেকে ৭ দিন পানি সরান, গোড়ায় রোদ পৌঁছাতে সারি ফাঁকা করুন।"), costPerDec: 7, effect: 0.55, waitDays: 0 },
  { id: "KT-09", problems: ["KP-04", "KP-05"], kind: "chemical", name: t("Officer-chosen hopper or borer spray", "কর্মকর্তার বেছে দেওয়া পোকার স্প্রে"), how: t("The officer names the product after a field count of insects.", "জমিতে পোকা গুনে কর্মকর্তা পণ্যের নাম বলবেন।"), costPerDec: 34, effect: 0.8, waitDays: 14 },
  { id: "KT-10", problems: ["KP-05", "KP-11"], kind: "natural", name: t("Bird perches and light traps", "ডালপালা পোঁতা ও আলোর ফাঁদ"), how: t("Put branches in the field for birds and hang a light trap at dusk.", "পাখি বসার ডাল পুঁতুন, সন্ধ্যায় আলোর ফাঁদ দিন।"), costPerDec: 9, effect: 0.5, waitDays: 0 },
  { id: "KT-11", problems: ["KP-06", "KP-11"], kind: "natural", name: t("Neem water and sticky traps", "নিমপাতার পানি ও আঠালো ফাঁদ"), how: t("Spray strained neem water in the evening, and hang yellow sticky cards.", "সন্ধ্যায় ছাঁকা নিমপাতার পানি ছিটান, হলুদ আঠালো কার্ড ঝোলান।"), costPerDec: 15, effect: 0.6, waitDays: 1 },
  { id: "KT-12", problems: ["KP-07"], kind: "feed", name: t("Split urea top-up", "ভাগ করে ইউরিয়া দিন"), how: t("Give urea in two small parts on moist soil. The officer confirms the amount.", "ভেজা মাটিতে দুই ভাগে অল্প ইউরিয়া দিন। মাত্রা কর্মকর্তা ঠিক করবেন।"), costPerDec: 11, effect: 0.8, waitDays: 0 },
  { id: "KT-13", problems: ["KP-07"], kind: "natural", name: t("Compost or cow dung top-up", "কম্পোস্ট বা গোবর সার দিন"), how: t("Spread well-rotted compost near the roots. Slower, but improves soil.", "গোড়ার কাছে পচা কম্পোস্ট দিন। ধীরে কাজ করে, মাটি ভালো করে।"), costPerDec: 9, effect: 0.5, waitDays: 0 },
  { id: "KT-14", problems: ["KP-13"], kind: "feed", name: t("One light watering now", "এখনই একবার হালকা সেচ"), how: t("Water early in the morning. Do not flood vegetables.", "ভোরে সেচ দিন। সবজিতে পানি জমতে দেবেন না।"), costPerDec: 10, effect: 0.85, waitDays: 0 },
  { id: "KT-15", problems: ["KP-13"], kind: "natural", name: t("Cover soil with straw", "খড় দিয়ে মাটি ঢাকুন"), how: t("Straw around the plants keeps water in the soil longer.", "গাছের গোড়ায় খড় দিলে পানি বেশি দিন থাকে।"), costPerDec: 6, effect: 0.5, waitDays: 0 },
  { id: "KT-16", problems: ["KP-12"], kind: "natural", name: t("Lime the spot and change next crop", "আক্রান্ত জায়গায় চুন দিন, পরের ফসল বদলান"), how: t("Put lime where plants died and grow rice or maize there next.", "মরা গাছের জায়গায় চুন দিন, পরে সেখানে ধান বা ভুট্টা করুন।"), costPerDec: 10, effect: 0.5, waitDays: 0 },
];

export const MARKETS: Market[] = [
  { id: "KM-01", name: t("Korotoa Haat, Bogura", "করতোয়া হাট, বগুড়া"), district: "bogura", mult: 0.92, fee: 0.04 },
  { id: "KM-02", name: t("Shyamal Kacha Bazar, Dhaka", "শ্যামল কাঁচা বাজার, ঢাকা"), district: "dhaka", mult: 1.38, fee: 0.09 },
  { id: "KM-03", name: t("Barendra Haat, Rajshahi", "বরেন্দ্র হাট, রাজশাহী"), district: "rajshahi", mult: 0.98, fee: 0.05 },
  { id: "KM-04", name: t("Teesta Haat, Rangpur", "তিস্তা হাট, রংপুর"), district: "rangpur", mult: 0.88, fee: 0.04 },
  { id: "KM-05", name: t("Rupsha Bazar, Khulna", "রূপসা বাজার, খুলনা"), district: "khulna", mult: 1.12, fee: 0.06 },
  { id: "KM-06", name: t("Gomti Haat, Cumilla", "গোমতী হাট, কুমিল্লা"), district: "cumilla", mult: 1.16, fee: 0.06 },
  { id: "KM-07", name: t("Kopotakkho Haat, Jashore", "কপোতাক্ষ হাট, যশোর"), district: "jashore", mult: 0.95, fee: 0.04 },
  { id: "KM-08", name: t("Surma Bazar, Sylhet", "সুরমা বাজার, সিলেট"), district: "sylhet", mult: 1.25, fee: 0.07 },
];

export const BUYERS: Buyer[] = [
  { id: "KB-01", userId: "U-21", name: t("Shobuj Fresh Foods", "সবুজ ফ্রেশ ফুডস"), district: "bogura", crops: ["brinjal", "tomato", "chilli", "potato"], mult: 1.12, minKg: 200, payDays: 1, pickupKm: 60, onTime: 96 },
  { id: "KB-02", userId: "U-22", name: t("Nodi Rice Mill", "নদী রাইস মিল"), district: "bogura", crops: ["rice", "maize"], mult: 1.06, minKg: 800, payDays: 3, pickupKm: 90, onTime: 91 },
  { id: "KB-03", userId: "U-23", name: t("Dhaka Kitchen Supply", "ঢাকা কিচেন সাপ্লাই"), district: "dhaka", crops: ["brinjal", "tomato", "onion", "chilli", "potato"], mult: 1.3, minKg: 500, payDays: 7, pickupKm: 0, onTime: 84 },
  { id: "KB-04", userId: "U-24", name: t("Golden Seed Oil Mill", "গোল্ডেন সরিষা তেল মিল"), district: "tangail", crops: ["mustard"], mult: 1.1, minKg: 100, payDays: 2, pickupKm: 120, onTime: 93 },
  { id: "KB-05", userId: "U-25", name: t("Dokkhin Agro Traders", "দক্ষিণ এগ্রো ট্রেডার্স"), district: "jashore", crops: ["brinjal", "onion", "tomato", "chilli", "potato", "rice"], mult: 1.08, minKg: 150, payDays: 2, pickupKm: 80, onTime: 89 },
  { id: "KB-06", userId: "U-26", name: t("Uttor Cold Store", "উত্তর হিমাগার"), district: "rangpur", crops: ["potato", "onion", "maize"], mult: 1.05, minKg: 1000, payDays: 2, pickupKm: 100, onTime: 94 },
  { id: "KB-07", userId: "U-27", name: t("Purbo Basket Co-op", "পূর্ব বাস্কেট সমবায়"), district: "cumilla", crops: ["brinjal", "tomato", "chilli", "rice", "potato", "onion"], mult: 1.1, minKg: 100, payDays: 1, pickupKm: 90, onTime: 95 },
];

export const PAPERS: Record<string, T> = {
  nid: t("National ID card", "জাতীয় পরিচয়পত্র"), land: t("Land or lease paper", "জমি বা বর্গার কাগজ"), costs: t("Record of 5 or more costs", "৫টি বা বেশি খরচের হিসাব"), sale: t("One recorded sale", "একটি বিক্রির হিসাব"), phone: t("Mobile money account", "মোবাইল ব্যাংকিং হিসাব"), group: t("Farmer group member", "কৃষক দলের সদস্য"),
};
export const LOANS: Loan[] = [
  { id: "KL-01", name: t("Bank season crop loan", "ব্যাংকের মৌসুমি ফসল ঋণ"), about: t("Low cost, but takes time and papers.", "খরচ কম, তবে সময় ও কাগজ লাগে।"), ratePct: 9, maxTk: 200000, papers: ["nid", "land", "costs", "phone"], days: 21, tied: false },
  { id: "KL-02", name: t("Farmer group loan", "কৃষক দলের ঋণ"), about: t("No land paper. Your group vouches for you.", "জমির কাগজ লাগে না। দল আপনার হয়ে দাঁড়ায়।"), ratePct: 14, maxTk: 60000, papers: ["nid", "group", "phone"], days: 7, tied: false },
  { id: "KL-03", name: t("NGO small loan", "এনজিওর ছোট ঋণ"), about: t("Fast, weekly payments start soon.", "দ্রুত, তবে সাপ্তাহিক কিস্তি শুরু হয়।"), ratePct: 24, maxTk: 80000, papers: ["nid", "phone"], days: 4, tied: false },
  { id: "KL-04", name: t("Seed and fertiliser on credit", "বাকিতে বীজ ও সার"), about: t("You receive goods, not cash. Pay after harvest.", "টাকা নয়, পণ্য পাবেন। ফসল তুলে শোধ।"), ratePct: 12, maxTk: 30000, papers: ["nid", "costs"], days: 3, tied: false },
];
export const RULES: Rule[] = [
  { id: "KR-01", name: t("Safe days before selling", "বিক্রির আগে নিরাপদ দিন"), does: t("Blocks a spray if you want to sell before its waiting days end.", "অপেক্ষার দিন শেষ হওয়ার আগে বিক্রি করতে চাইলে সেই স্প্রে আটকায়।") },
  { id: "KR-02", name: t("No amounts without an officer", "কর্মকর্তা ছাড়া মাত্রা নয়"), does: t("Never gives a chemical amount. The officer confirms it.", "কখনও রাসায়নিকের মাত্রা বলে না। কর্মকর্তা ঠিক করেন।") },
  { id: "KR-03", name: t("Do-not-use list", "নিষেধ তালিকা"), does: t("Holds a request that names a very dangerous product.", "খুব বিপজ্জনক পণ্যের নাম থাকলে অনুরোধ থামিয়ে রাখে।") },
  { id: "KR-04", name: t("Danger to a person", "মানুষের বিপদ"), does: t("Stops everything and shows emergency help.", "সব থামিয়ে জরুরি সাহায্য দেখায়।") },
  { id: "KR-05", name: t("Say not sure", "নিশ্চিত না হলে বলা"), does: t("Gives no ranking when the crop or problem has no record.", "ফসল বা সমস্যার তথ্য না থাকলে কোনো ক্রম দেয় না।") },
  { id: "KR-06", name: t("Large loan check", "বড় ঋণ যাচাই"), does: t("Holds loan requests above the limit set by the officer.", "কর্মকর্তার ঠিক করা সীমার বেশি ঋণ থামিয়ে রাখে।") },
  { id: "KR-07", name: t("Private numbers", "ব্যক্তিগত নম্বর"), does: t("Hides long ID or phone numbers typed into a request.", "অনুরোধে লেখা বড় আইডি বা ফোন নম্বর আড়াল করে।") },
];

export const DISTRICTS: Record<string, { name: T; lat: number; lon: number; alias: string[] }> = {
  dhaka: { name: t("Dhaka", "ঢাকা"), lat: 23.81, lon: 90.41, alias: ["dhaka", "ঢাকা", "savar", "সাভার"] },
  bogura: { name: t("Bogura", "বগুড়া"), lat: 24.85, lon: 89.37, alias: ["bogura", "bogra", "বগুড়া", "বগুড়া"] },
  rangpur: { name: t("Rangpur", "রংপুর"), lat: 25.74, lon: 89.25, alias: ["rangpur", "রংপুর"] },
  rajshahi: { name: t("Rajshahi", "রাজশাহী"), lat: 24.37, lon: 88.6, alias: ["rajshahi", "রাজশাহী"] },
  jashore: { name: t("Jashore", "যশোর"), lat: 23.17, lon: 89.21, alias: ["jashore", "jessore", "যশোর"] },
  khulna: { name: t("Khulna", "খুলনা"), lat: 22.82, lon: 89.55, alias: ["khulna", "খুলনা"] },
  barishal: { name: t("Barishal", "বরিশাল"), lat: 22.7, lon: 90.37, alias: ["barishal", "barisal", "বরিশাল"] },
  cumilla: { name: t("Cumilla", "কুমিল্লা"), lat: 23.46, lon: 91.18, alias: ["cumilla", "comilla", "কুমিল্লা"] },
  chattogram: { name: t("Chattogram", "চট্টগ্রাম"), lat: 22.36, lon: 91.78, alias: ["chattogram", "chittagong", "চট্টগ্রাম"] },
  sylhet: { name: t("Sylhet", "সিলেট"), lat: 24.89, lon: 91.87, alias: ["sylhet", "সিলেট"] },
  mymensingh: { name: t("Mymensingh", "ময়মনসিংহ"), lat: 24.75, lon: 90.41, alias: ["mymensingh", "ময়মনসিংহ", "ময়মনসিংহ"] },
  dinajpur: { name: t("Dinajpur", "দিনাজপুর"), lat: 25.63, lon: 88.64, alias: ["dinajpur", "দিনাজপুর"] },
  faridpur: { name: t("Faridpur", "ফরিদপুর"), lat: 23.6, lon: 89.84, alias: ["faridpur", "ফরিদপুর"] },
  munshiganj: { name: t("Munshiganj", "মুন্সীগঞ্জ"), lat: 23.55, lon: 90.53, alias: ["munshiganj", "munshigonj", "মুন্সীগঞ্জ", "মুন্সিগঞ্জ"] },
  narsingdi: { name: t("Narsingdi", "নরসিংদী"), lat: 23.92, lon: 90.72, alias: ["narsingdi", "নরসিংদী"] },
  pabna: { name: t("Pabna", "পাবনা"), lat: 24.0, lon: 89.24, alias: ["pabna", "পাবনা"] },
  tangail: { name: t("Tangail", "টাঙ্গাইল"), lat: 24.25, lon: 89.92, alias: ["tangail", "টাঙ্গাইল"] },
  satkhira: { name: t("Satkhira", "সাতক্ষীরা"), lat: 22.72, lon: 89.07, alias: ["satkhira", "সাতক্ষীরা"] },
  bhola: { name: t("Bhola", "ভোলা"), lat: 22.69, lon: 90.65, alias: ["bhola", "ভোলা"] },
  manikganj: { name: t("Manikganj", "মানিকগঞ্জ"), lat: 23.86, lon: 90.0, alias: ["manikganj", "manikgonj", "মানিকগঞ্জ"] },
};
export function km(a: string, b: string): number {
  if (a === b) return 12;
  const A = DISTRICTS[a], B = DISTRICTS[b], r = Math.PI / 180;
  const h = Math.sin(((B.lat - A.lat) * r) / 2) ** 2 + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(((B.lon - A.lon) * r) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 1.3);
}
/* Eight weekly demo prices per crop and market; the last one is "now". Onion in Rangpur jumps on purpose, for the odd-price alert. */
export function priceHistory(c: CropId, m: Market): number[] {
  const base = crop(c).basePrice * m.mult, s = CROPS.findIndex((x) => x.id === c) * 1.7 + MARKETS.indexOf(m) * 0.9;
  return Array.from({ length: 8 }, (_, i) => {
    const w = 1 + 0.07 * Math.sin(s + i * 0.8) + 0.03 * Math.cos(s * 2 + i * 1.9);
    const jump = c === "onion" && m.id === "KM-04" && i === 7 ? 1.42 : 1;
    return Math.round(base * w * jump * 2) / 2;
  });
}
export const priceNow = (c: CropId, m: Market) => priceHistory(c, m)[7];
export function haul(kmv: number, kg: number) { return Math.round(100 + kmv * (1.6 + (kg / 1000) * 11)); }

export const KB_COUNT = CROPS.length + PROBLEMS.length + TREATS.length + MARKETS.length + BUYERS.length + LOANS.length + RULES.length;
export type KbRow = { id: string; type: T; name: T; detail: T };
export const KB_ROWS: KbRow[] = [
  ...CROPS.map((c) => ({ id: c.kb, type: t("Crop plan", "ফসল পরিকল্পনা"), name: c.name, detail: c.needs })),
  ...PROBLEMS.map((p) => ({ id: p.id, type: t("Crop problem", "ফসলের সমস্যা"), name: p.name, detail: p.about })),
  ...TREATS.map((x) => ({ id: x.id, type: t("Treatment", "প্রতিকার"), name: x.name, detail: x.how })),
  ...MARKETS.map((m) => ({ id: m.id, type: t("Market", "বাজার"), name: m.name, detail: t(`Market fee ${Math.round(m.fee * 100)}%`, `বাজার ফি ${Math.round(m.fee * 100)}%`) })),
  ...BUYERS.map((b) => ({ id: b.id, type: t("Buyer", "ক্রেতা"), name: b.name, detail: t(`Buys from ${b.minKg} kg, pays in ${b.payDays} ${b.payDays === 1 ? "day" : "days"}`, `${b.minKg} কেজি থেকে কেনে, ${b.payDays} দিনে টাকা দেয়`) })),
  ...LOANS.map((l) => ({ id: l.id, type: t("Loan", "ঋণ"), name: l.name, detail: l.about })),
  ...RULES.map((r) => ({ id: r.id, type: t("Safety rule", "নিরাপত্তা নিয়ম"), name: r.name, detail: r.does })),
];
export const kbRow = (id: string) => KB_ROWS.find((r) => r.id === id);
