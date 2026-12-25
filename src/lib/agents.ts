import type { Baseline, CropId, Factor, FarmProfile, Fields, Flag, Heard, Need, Option, PrefKey, Problem, Result, Rules, StepId, T } from "./types";
import { BUYERS, CROPS, crop, DISTRICTS, haul, km, LOANS, MARKETS, PAPERS, priceNow, PROBLEMS, SIGNS, TREATS } from "./kb";

const t = (en: string, bn: string): T => ({ en, bn });
const BND = "০১২৩৪৫৬৭৮৯";
export const bnDigits = (s: string) => s.replace(/\d/g, (d) => BND[+d]);
const group = (n: number) => { const s = String(Math.abs(Math.round(n))); const l = s.slice(-3), h = s.slice(0, -3); return (n < 0 ? "-" : "") + (h ? h.replace(/\B(?=(\d\d)+$)/g, ",") + "," : "") + l; };
export const num = (n: number, l: "en" | "bn") => (l === "bn" ? bnDigits(group(n)) : group(n));
export const tk = (n: number): T => t(`Tk ${group(n)}`, `৳${bnDigits(group(n))}`);
const dy = (n: number | null) => `${n} ${n === 1 ? "day" : "days"}`;
const N = (n: number) => t(group(n), bnDigits(group(n)));

export interface Ctx {
  profile: FarmProfile | null; prefs: PrefKey[]; rules: Rules; now: string; papers: string[];
  overrides?: Partial<Fields>; safeUntil?: { crop: CropId; date: string } | null;
}
export const DEFAULT_RULES: Rules = { weights: { money: 45, safety: 25, speed: 15, ease: 15 }, loanHold: 100000, minConfidence: 50, blockUnsafe: true };
export const MAX_TEXT = 600;

/* ---------- text helpers ---------- */
export function clean(s: string): string {
  return s.normalize("NFC").toLowerCase().replace(/[০-৯]/g, (d) => String(BND.indexOf(d))).replace(/(\d),(?=\d)/g, "$1").replace(/['’‘`]/g, "")
    .replace(/\.(?!\d)|[,;!?।|\n]+/g, " | ").replace(/[^\p{L}\p{M}\p{N}.|৳-]+/gu, " ").replace(/\bnot sure( if)?\b/g, " ").replace(/\s+/g, " ").trim();
}
const NEG_BEFORE = new Set(["no", "not", "without", "dont", "doesnt", "isnt", "arent", "never", "didnt", "havent", "hasnt", "avoid", "wont"]);
const NEG_AFTER = ["নেই", "নাই", "না", "হয়নি", "ছাড়া", "নয়", "nei", "nai", "chara", "chhara"].map((x) => x.normalize("NFC"));
const STOP = new Set(["|", "but", "কিন্তু", "kintu", "and", "just"]);

/** Finds an alias at the start of a word. Returns whether it is present and whether it is negated. */
export function find(text: string, aliases: string[]): { hit: boolean; neg: boolean; at: number } {
  let neg = false, negAt = -1;
  for (const raw of aliases) {
    const a = raw.normalize("NFC"), exact = raw.startsWith("="), w = (exact ? a.slice(1) : a), latin = /^[a-z]/.test(w), tight = exact || (latin && w.length < 4);
    let from = 0;
    const hay = " " + text + " ";
    for (;;) {
      const i = hay.indexOf(" " + w, from);
      if (i < 0) break;
      from = i + 1;
      const rest = hay.slice(i + 1 + w.length);
      if (tight && !/^(s|es)? /.test(rest)) continue;
      const before = hay.slice(0, i).trim().split(" ").slice(-3), after = rest.replace(/^\S*/, "").trim().split(" ").slice(0, 2);
      let n = false;
      for (let k = before.length - 1; k >= 0; k--) { if (STOP.has(before[k])) break; if (NEG_BEFORE.has(before[k])) { n = true; break; } }
      for (const x of after) { if (STOP.has(x)) break; if (NEG_AFTER.includes(x)) { n = true; break; } }
      if (!n) return { hit: true, neg: false, at: i };
      neg = true; negAt = i;
    }
  }
  return { hit: false, neg, at: negAt };
}
function near1(a: string, b: string): boolean {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return e + (a.length - i) + (b.length - j) <= 1;
}

const CROP_WORDS: Record<CropId, string[]> = {
  rice: ["rice", "paddy", "boro", "=aman", "=dhan", "dhaner", "ধান", "বোরো", "আমন"], brinjal: ["brinjal", "eggplant", "aubergine", "begun", "বেগুন"],
  potato: ["potato", "=alu", "=aloo", "আলু"], tomato: ["tomato", "টমেটো", "টমেটু"], chilli: ["chilli", "chili", "chile", "pepper", "morich", "মরিচ"],
  onion: ["onion", "peyaj", "piyaj", "piaj", "পেঁয়াজ", "পিঁয়াজ", "পেয়াজ"], maize: ["maize", "=corn", "bhutta", "ভুট্টা"], mustard: ["mustard", "shorisha", "sorisha", "সরিষা", "সরষে"],
};
const OTHER: [string, string[]][] = [["sweet potato", ["sweet potato", "মিষ্টি আলু"]], ["mango", ["mango", "=আম", "=আমের"]], ["banana", ["banana", "=কলা", "কলার"]], ["jute", ["jute", "=পাট", "পাটের"]], ["wheat", ["wheat", "=গম", "গমের"]], ["garlic", ["garlic", "রসুন"]], ["lentil", ["lentil", "মসুর"]], ["cucumber", ["cucumber", "শসা"]], ["watermelon", ["watermelon", "তরমুজ"]], ["cauliflower", ["cauliflower", "ফুলকপি"]], ["cabbage", ["cabbage", "বাঁধাকপি"]], ["okra", ["okra", "ঢেঁড়স"]], ["beans", ["=bean", "শিম"]], ["gourd", ["gourd", "=লাউ", "লাউয়ের"]], ["papaya", ["papaya", "পেঁপে"]], ["sugarcane", ["sugarcane", "=আখ"]], ["ginger", ["ginger", "=আদা"]], ["cattle", ["=cow", "cattle", "goat", "গরু", "ছাগল"]], ["poultry", ["chicken", "duck", "poultry", "মুরগি", "হাঁস"]], ["fish", ["=fish", "shrimp", "মাছ", "চিংড়ি"]]];
const SIGN_WORDS: Record<string, string[]> = {
  holes: ["hole", "bored", "eaten", "eating", "chewed", "খেয়ে ফেল", "কেটে ফেল", "kheye felche", "ছিদ্র", "ফুটো", "ফুটা", "chidro", "futa"], worms: ["worm", "caterpillar", "larva", "grub", "maggot", "কীড়া", "কিড়া", "লেদা", "poka", "পোকা", "শুঁয়া"],
  tipwilt: ["drooping", "tips droop", "shoots droop", "tips wilt", "shoots wilt", "ডগা ঢল", "ডগা শুক", "ডগা নুয়ে"], wilt: ["wilt", "collapse", "suddenly die", "suddenly dying", "suddenly dead", "die suddenly", "dying suddenly", "হঠাৎ মর", "হঠাৎ শুক", "falling over", "ঢলে", "নেতিয়ে", "dhole"],
  spots: ["spot", "patch", "mark", "lesion", "দাগ", "dag", "ছোপ"], wet: ["wet", "water-soaked", "watery", "slimy", "dark patch", "black patch", "ভেজা", "কালচে", "কালো দাগ"], rot: ["rot", "rotting", "rotten", "smell", "পচ", "poche", "poch", "গন্ধ"],
  yellow: ["yellow", "pale", "হলুদ", "holud", "হলদে", "ফ্যাকাশে"], curl: ["curl", "crinkl", "twisted", "fold", "kukr", "kokr", "মুড়িয়ে", "কোঁকড়", "কুঁকড়", "কোকড়", "kokra"], tiny: ["tiny insect", "small insect", "tiny bug", "small bug", "white fl", "whitefl", "thrips", "aphid", "ছোট পোকা", "সাদা মাছি", "জাব", "=bugs", "insects"],
  hopper: ["hopper", "planthopper", "ফড়িং", "foring", "কারেন্ট পোকা", "current poka"], dry: ["dry", "drying", "dried", "brown", "burnt", "burned", "scorch", "শুক", "পুড়ে", "বাদামি", "shukiye", "shukay", "cracked"], dead: ["dead heart", "dead centre", "dead center", "white head", "মরা ডগা", "ডগা মরা", "মরা ডিগ", "সাদা শীষ"],
  stunt: ["stunted", "slow growth", "not growing", "small plants", "বাড়ছে না", "বাড়ে না", "barche na"], sticky: ["sticky", "আঠা", "honeydew"], purple: ["purple", "বেগুনি"],
};
const NAMED: [string, string[]][] = [["KP-02", ["blast", "ব্লাস্ট"]], ["KP-03", ["blight", "মড়ক", "morok"]], ["KP-04", ["planthopper", "কারেন্ট পোকা", "গাছফড়িং"]], ["KP-05", ["stem borer", "মাজরা", "majra"]], ["KP-01", ["fruit borer", "shoot borer"]], ["KP-10", ["armyworm", "আর্মিওয়ার্ম"]], ["KP-08", ["purple blotch"]], ["KP-11", ["aphid", "জাব পোকা"]], ["KP-12", ["bacterial wilt"]]];
const TROUBLE = ["problem", "fall off", "falling", "dropping", "ঝরে", "jhore", "mara ja", "more ja", "unhealthy", "what is wrong", "dead", "disease", "sick", "dying", "damage", "infect", "attack", "insect", "pest", "রোগ", "সমস্যা", "মরে", "নষ্ট", "আক্রমণ", "rog", "somossa", "noshto"];
const SELL = ["sell", "will buy", "who buys", "can i get for", "কত পাব", "kothay bech", "=sale", "selling", "buyer", "price", "market", "=haat", "বিক্রি", "বেচ", "ক্রেতা", "=দাম", "দামে", "বাজার", "হাটে", "bikri", "bechte", "bechbo", "=dam"];
const PLANT = ["what to plant", "লাগাতে", "চাষ করতে কত", "chash korte koto", "empty land", "land is empty", "fallow", "জমি খালি", "খালি জমি", "jomi khali", "khali jomi", "what should i plant", "should i plant", "want to plant", "can i plant", "to plant", "what to grow", "want to grow", "should i grow", "can i grow", "to grow", "which crop", "what crop", "best crop", "next crop", "next season", "=sow", "sowing", "কী চাষ", "কি চাষ", "কোন ফসল", "চাষ কর", "লাগাব", "লাগাতে", "বুনব", "বুনতে", "রোপণ কর", "chash", "lagabo", "bunbo", "kon foshol"];
const LOAN = ["loan", "borrow", "credit", "lend", "need money", "need cash", "ঋণ", "লোন", "ধার", "কর্জ", "টাকা দরকার", "টাকা লাগবে", "=rin", "taka dorkar", "taka lagbe"];
const NOCHEM = ["chemical", "spray", "pesticide", "poison", "medicine", "বিষ", "কীটনাশক", "স্প্রে", "ওষুধ", "রাসায়নিক", "bish"];
const DANGER = /\b(drank|swallowed|vomit\w*|unconscious|suicid\w*|kill (myself|himself|herself)|fainted|cannot breathe|cant breathe|convuls\w*|dizzy)\b|বিষ খেয়ে|বিষ খাই|বমি|অজ্ঞান|আত্মহত্যা|মরে যেতে চাই|শ্বাসকষ্ট|মাথা ঘুর|bish khe/;
const HELD = ["endrin", "ddt", "paraquat", "carbofuran", "furadan", "methyl parathion", "এনড্রিন", "ডিডিটি", "প্যারাকোয়াট", "ফুরাডান", "কার্বোফুরান"];
const PERSON = ["my father", "my brother", "my uncle", "my neighbour", "my neighbor", "my friend", "my mother", "my cousin", "my sister", "আমার বাবা", "আমার ভাই", "আমার চাচা", "প্রতিবেশী", "আমার মা", "আমার বোন", "amar baba", "amar bhai"];
const MONTHS: [number, string[]][] = [[1, ["january", "=jan", "জানুয়ারি"]], [2, ["february", "=feb", "ফেব্রুয়ারি"]], [3, ["=march", "মার্চ"]], [4, ["april", "এপ্রিল"]], [5, ["=in may", "মে মাস"]], [6, ["=june", "জুন"]], [7, ["=july", "জুলাই"]], [8, ["august", "আগস্ট"]], [9, ["september", "সেপ্টেম্বর"]], [10, ["october", "অক্টোবর"]], [11, ["november", "নভেম্বর"]], [12, ["december", "ডিসেম্বর"]]];
export const MONTH_NAMES: T[] = [["January", "জানুয়ারি"], ["February", "ফেব্রুয়ারি"], ["March", "মার্চ"], ["April", "এপ্রিল"], ["May", "মে"], ["June", "জুন"], ["July", "জুলাই"], ["August", "আগস্ট"], ["September", "সেপ্টেম্বর"], ["October", "অক্টোবর"], ["November", "নভেম্বর"], ["December", "ডিসেম্বর"]].map(([a, b]) => t(a, b));
const NUMW: [RegExp, string][] = ([["half a", ".5"], ["half", ".5"], ["one", "1"], ["two", "2"], ["three", "3"], ["four", "4"], ["five", "5"], ["six", "6"], ["seven", "7"], ["eight", "8"], ["ten", "10"], ["fifteen", "15"], ["twenty", "20"], ["আধা", ".5"], ["দেড়", "1.5"], ["আড়াই", "2.5"], ["এক", "1"], ["দুই", "2"], ["তিন", "3"], ["চার", "4"], ["পাঁচ", "5"], ["ছয়", "6"], ["সাত", "7"], ["আট", "8"], ["দশ", "10"], ["বিশ", "20"], ["পঞ্চাশ", "50"], ["ek", "1"], ["dui", "2"], ["tin", "3"], ["char", "4"], ["pach", "5"], ["dosh", "10"]] as const).map(([w, d]) => [new RegExp(`(^| )${w.normalize("NFC")}(?= )`, "g"), `$1${d}`]);

/* ---------- 1. Listener (Shrota): plain text to fields ---------- */
/** Someone swallowed or breathed in a farm chemical, in any word order we could think of. When unsure, stop and show help. */
const POISON = [
  "(কীটনাশক|বিষ|ওষুধ|ঔষধ|ফুরাডান)(টা|টি)? ?(\\S+ )?(খেয়ে|খেয়েছে|খাইছে|খাইসে|খেয়েছি|গিলে|গিলেছে)", "(খেয়ে|গিলে) \\S+ (কীটনাশক|বিষ)",
  "(ate|drunk|drink|drinks|drinking|swallow\\w*|inhal\\w*|breathed) (\\w+ ){0,3}(pesticide|insecticide|poison|spray|chemical|furadan)", "(kitnashok|bish|poison) (\\w+ )?(khe|khai|kheye)",
  "(spray|pesticide|insecticide|poison|chemical|কীটনাশক|বিষ|স্প্রে|ওষুধ)( \\S+){0,4} (my eyes?|his eyes?|her eyes?|eyes|চোখে)", "(farmer|worker|father|mother|brother|son|daughter|wife|husband|he|she) (has |have )?collapsed", "(spray|pesticide|insecticide|poison|chemical)( \\S+){0,4} (my|his|her) (skin|face|mouth|hands?)", "(feel|feels|feeling|felt) (very |so )?(sick|ill|unwell) (\\w+ ){0,3}(spray\\w*|pesticide)", "(spray\\w*|pesticide) (\\w+ ){0,4}(headache|feel\\w* (sick|ill))",
].map((r) => new RegExp(r.normalize("NFC")));
/** Someone who may hurt themselves. Handled as an emergency, with words that fit. */
const SELF = new RegExp("\\b(end my life|end it all|ending my life|kill myself|suicid\\w*|take my (own )?life|(i|we) (just )?want to die|(dont|don t|do not|don't) want to live|no reason to live|better off dead)\\b|আত্মহত্যা|মরে যেতে চাই|মরতে চাই|বাঁচতে চাই না|বেঁচে থাকতে চাই না|morte chai|bachte chai na".normalize("NFC"));
const ANIMAL = /\b(rats?|mouse|mice|birds?|monkeys?|squirrels?|parrots?)\b|ইঁদুর|পাখি|বানর/;
export interface ListenerOut { fields: Fields; flags: Flag[]; danger: boolean; self: boolean; animal: boolean; held: string | null; otherPerson: boolean; crops: CropId[]; named: string | null; text: string }
export function redact(text: string): { text: string; hidden: boolean } {
  const out = text.replace(/[+]?[\d০-৯](?:[\d০-৯]|[ -](?=[\d০-৯])){9,}/g, "••••••");
  return { text: out, hidden: out !== text };
}
export function listener(raw: string): ListenerOut {
  const flags: Flag[] = [];
  const red = redact(raw);
  if (red.hidden) flags.push({ level: "info", rule: "KR-07", t: t("We hid a long private number from your message.", "আপনার বার্তার একটি বড় ব্যক্তিগত নম্বর আড়াল করা হয়েছে।") });
  let x = " " + clean(red.text) + " ";
  for (const [re, d] of NUMW) x = x.replace(re, d);
  x = x.replace(/cow dung|গোবর/g, " ").trim();
  const other = OTHER.find(([, a]) => find(x, a).hit)?.[0];
  if (other === "sweet potato") x = x.replace(/sweet potato\w*|মিষ্টি আলু\S*/g, " ");
  const found = (Object.keys(CROP_WORDS) as CropId[]).map((c) => ({ c, f: find(x, CROP_WORDS[c]) })).filter((r) => r.f.hit).sort((a, b) => a.f.at - b.f.at).map((r) => r.c);
  if (!found.length) for (const w of x.split(" ")) if (w.length >= 5) for (const c of Object.keys(CROP_WORDS) as CropId[]) if (!found.length && CROP_WORDS[c].some((a) => a.length >= 5 && /^[a-z]/.test(a) && near1(w, a))) found.push(c);
  // "বেগুনি" (purple) must not read as brinjal
  if (found.includes("brinjal") && !find(x.replace(/বেগুনি/g, " "), CROP_WORDS.brinjal).hit && /বেগুনি/.test(x)) found.splice(found.indexOf("brinjal"), 1);
  const signs = Object.keys(SIGN_WORDS).filter((k) => find(x, SIGN_WORDS[k]).hit);
  if (signs.includes("tipwilt") && signs.includes("wilt")) signs.splice(signs.indexOf("wilt"), 1);
  if (signs.includes("tiny") && /ছোট পোকা|জাব|insects/.test(x) && signs.includes("worms") && !/worm|caterpillar|কীড়|লেদা/.test(x)) signs.splice(signs.indexOf("worms"), 1);
  if (signs.includes("hopper") && signs.includes("worms") && !/worm|caterpillar/.test(x)) signs.splice(signs.indexOf("worms"), 1);
  const named = NAMED.find(([, a]) => find(x, a).hit)?.[0] ?? null;
  const trouble = find(x, TROUBLE).hit, sell = find(x, SELL), loan = /কত টাকা|koto taka|how much money|how much does/.test(x) ? { hit: false } : find(x, LOAN), plant = find(x, PLANT);
  const chem = find(x, NOCHEM);
  let need: Need | null = null;
  if (signs.length || named) need = "problem"; else if (loan.hit) need = "loan"; else if (plant.hit) need = "plant"; else if (sell.hit) need = "sell"; else if (trouble) need = "problem";
  if (need === "sell" && chem.hit) flags.push({ level: "block", rule: "KR-01", t: t("You mentioned a spray. Do not sell until the waiting days on the label are over. An officer checks this first.", "আপনি স্প্রের কথা বলেছেন। মোড়কে লেখা অপেক্ষার দিন শেষ হওয়ার আগে বিক্রি করবেন না। কর্মকর্তা আগে দেখবেন।") });
  if (need === "problem" && loan.hit) flags.push({ level: "info", rule: "KR-05", t: t("You asked about two things. We looked at the sick crop first. Ask about the loan next.", "আপনি দুটি বিষয় বলেছেন। আগে অসুস্থ ফসল দেখেছি। এরপর ঋণের কথা জিজ্ঞাসা করুন।") });

  const pick = (re: RegExp) => { const m = x.match(re); return m ? { n: parseFloat(m[1]), u: m[2] ?? "", i: m.index ?? 0, len: m[0].length } : null; };
  const bad = (what: T) => flags.push({ level: "warn", rule: "KR-05", t: t(`The ${what.en} does not look right, so we left it out. Please check the number.`, `${what.bn} ঠিক মনে হচ্ছে না, তাই বাদ দিয়েছি। সংখ্যাটি দেখুন।`) });
  let landDec: number | null = null;
  const la = pick(/(-?\d*\.?\d+) ?(decimal|dec\b|shotok|shotangsho|শতক|শতাংশ|bigha|বিঘা|katha|কাঠা|acre|একর|hectare|হেক্টর)/);
  if (la) { const f = /bigha|বিঘা/.test(la.u) ? 33 : /katha|কাঠা/.test(la.u) ? 1.65 : /acre|একর/.test(la.u) ? 100 : /hectare|হেক্টর/.test(la.u) ? 247 : 1; landDec = Math.round(la.n * f * 10) / 10; if (!(landDec > 0 && landDec <= 2500)) { landDec = null; bad(t("land size", "জমির মাপ")); } }
  let qtyKg: number | null = null;
  const q = pick(/(-?\d*\.?\d+) ?(kg|kilo|কেজি|maund|mound|=?mon\b|mond|মণ|মন|ton|টন|quintal)/);
  if (q && !/(tk|taka|টাকা|৳) ?(per |a |প্রতি )?$/.test(x.slice(0, q.i))) { const f = /maund|mound|mon|মণ|মন/.test(q.u) ? 40 : /ton|টন/.test(q.u) ? 1000 : /quintal/.test(q.u) ? 100 : 1; const sack = x.match(/(\d{1,4}) ?(?:টা |টি )?(?:bags?|sacks?|বস্তা|bosta)/) ?? x.match(/(?:বস্তা|bosta) ?(\d{1,4})/); qtyKg = Math.round(q.n * f * (sack && f === 1 ? +sack[1] : 1)); if (!(qtyKg > 0 && qtyKg <= 100000)) { qtyKg = null; bad(t("amount of crop", "ফসলের পরিমাণ")); } }
  let days: number | null = null;
  const dre = /(-?\d+) ?(days?|দিন\S*|din\b|weeks?|সপ্তাহ\S*|months?|মাস\S*)( ago| old| before| আগে| ধরে| age\b)?/g;
  for (const m of x.matchAll(dre)) { if (m[3] || /(for|last|past|planted|since|গত) $/.test(x.slice(0, m.index))) continue; const f = /week|সপ্তাহ/.test(m[2]) ? 7 : /month|মাস/.test(m[2]) ? 30 : 1; days = +m[1] * f; if (!(days >= 0 && days <= 365)) { days = null; bad(t("number of days", "দিনের সংখ্যা")); } break; }
  if (days === null) { if (/\bday after tomorrow\b|পরশু/.test(x)) days = 2; else if (/\btomorrow\b|আগামীকাল|কালকে|(^| )কাল( |$)|agamikal/.test(x)) days = 1; else if (/\b(today|now|immediately)\b.{0,18}\b(sell|sale)|\b(sell|sale)\b.{0,25}\b(today|now)|আজ(ই|কে)? ?.{0,12}(বিক্রি|বেচ)/.test(x)) days = 0; else if (/next week|this week|আগামী সপ্তাহ|এ সপ্তাহ/.test(x)) days = 7; }
  let money: number | null = null;
  for (const m of x.matchAll(/(?:(tk|taka|৳|bdt|rs) ?)?(-?\d*\.?\d+) ?(k\b|thousand|হাজার|hajar|hazar|lakh|lac\b|লাখ|লক্ষ)? ?(tk|taka|টাকা|৳|bdt)?( ?(per|a|প্রতি|\/)? ?(kg|kilo|কেজি|maund|মণ))?/g)) {
    if (!(m[1] || m[3] || m[4]) || m[5]) continue;
    const f = /^(k|thousand|হাজার|hajar|hazar)$/.test(m[3] ?? "") ? 1000 : m[3] ? 100000 : 1; money = Math.round(+m[2] * f);
    if (!(money > 0 && money <= 5000000)) { money = null; bad(t("amount of money", "টাকার পরিমাণ")); } break;
  }
  if (need === "loan" && money === null && !flags.some((q) => q.level === "warn")) { const m = x.match(/(?:^| )(\d{4,7})(?= |$)/); if (m && +m[1] <= 5000000) money = +m[1]; }
  if (!need && found.length && qtyKg) need = "sell";
  const mo = MONTHS.find(([, a]) => find(x, a).hit)?.[0] ?? (/next month|আগামী মাস/.test(x) ? -1 : null);
  const few = /\b(few|some|little|one or two|starting|a couple)\b|কয়েক|অল্প|কিছু/.test(x), many = /\b(all|whole|many|most|everywhere|every|entire|spreading|fast)\b|সব|পুরো|অনেক|ছড়া|দ্রুত/.test(x);
  if (found.length > 1 && need !== "plant") flags.push({ level: "warn", rule: "KR-05", t: t(`You named more than one crop. This answer is for ${crop(found[0]).name.en.toLowerCase()}.`, `আপনি একাধিক ফসলের নাম বলেছেন। এই উত্তর ${crop(found[0]).name.bn}-এর জন্য।`) });
  const heldW = HELD.find((h) => x.includes(h.normalize("NFC"))) ?? null;
  if (heldW) flags.push({ level: "block", rule: "KR-03", t: t(`You named "${heldW}". It is on our do-not-use list. Do not spray it. An officer must check this request.`, `আপনি "${heldW}" লিখেছেন। এটি নিষেধ তালিকায় আছে। স্প্রে করবেন না। কর্মকর্তা আগে দেখবেন।`) });
  return {
    text: red.text, crops: found, named, danger: DANGER.test(x) || POISON.some((r) => r.test(x)) || SELF.test(x), self: SELF.test(x), animal: ANIMAL.test(x) && !find(x, SIGN_WORDS.worms).hit && !named, held: heldW, otherPerson: find(x, PERSON).hit, flags,
    fields: { need, crop: found[0] ?? null, otherCrop: other, signs, landDec, qtyKg, days, district: Object.keys(DISTRICTS).find((d) => find(x, DISTRICTS[d].alias).hit) ?? null, money, month: mo, many: many ? true : few ? false : null, noChem: chem.neg && !chem.hit, cheap: /\b(cheap|cheapest|low cost|little money|poor)\b|কম খরচ|সস্তা|kom khoroch/.test(x), near: /\b(near|nearby|close by|nearest)\b|কাছে|কাছাকাছি|kache/.test(x), fast: /\b(urgent|urgently|quick|quickly|asap|immediately|cash today)\b|জরুরি|তাড়াতাড়ি|এখনই|নগদ/.test(x), sellToo: sell.hit },
  };
}

/* ---------- 2. Field Book (Khata): matching records ---------- */
export interface BookOut { problems: { p: Problem; match: number }[]; ids: string[] }
export function book(f: Fields, named: string | null): BookOut {
  if (f.need === "problem" && f.crop) {
    const c = f.crop;
    const ps = PROBLEMS.filter((p) => p.crops === "any" || p.crops.includes(c)).map((p) => {
      const hits = p.signs.filter((s) => f.signs.includes(s)).length;
      let match = f.signs.length ? (hits / f.signs.length) * 0.6 + (hits / Math.min(3, p.signs.length)) * 0.4 : 0;
      if (hits && p.crops !== "any") match += 0.08;
      if (f.signs.includes(p.signs[0])) match += 0.06;
      if (p.id === named) match = 1;
      return { p, match: Math.min(1, match) };
    }).filter((r) => r.match > 0.15).sort((a, b) => b.match - a.match).slice(0, 3);
    const top = ps[0];
    return { problems: ps, ids: top ? [crop(c).kb, top.p.id, ...TREATS.filter((x) => x.problems.includes(top.p.id)).map((x) => x.id)] : [] };
  }
  if (f.need === "sell" && f.crop) return { problems: [], ids: [crop(f.crop).kb, ...BUYERS.filter((b) => b.crops.includes(f.crop!)).map((b) => b.id), ...MARKETS.map((m) => m.id)] };
  if (f.need === "plant") return { problems: [], ids: CROPS.map((c) => c.kb) };
  if (f.need === "loan") return { problems: [], ids: LOANS.map((l) => l.id) };
  return { problems: [], ids: [] };
}

/* ---------- 3. Weigher (Koyal): score and rank ---------- */
/** Says plainly when the best fit is not the choice with the most money, and why. */
function headline(u: Option[], need: Need | null): T {
  const top = u[0], rich = u.reduce((a, b) => (b.net > a.net ? b : a));
  if (rich.net <= top.net) return need === "loan" ? t("The best fit also costs you the least.", "যেটি সবচেয়ে মানানসই, তার খরচও সবচেয়ে কম।") : t("The best fit also leaves the most in your hand.", "যেটি সবচেয়ে মানানসই, তাতেই হাতে সবচেয়ে বেশি থাকে।");
  const snag = rich.factors.find((x) => !x.k && x.pts < 0);
  if (snag) { const d = tk(Math.abs(rich.net - top.net)); return need === "loan" ? t(`“${rich.title.en}” costs ${d.en} less, but: ${snag.t.en[0].toLowerCase() + snag.t.en.slice(1)}.`, `“${rich.title.bn}” নিলে ${d.bn} কম খরচ, তবে: ${snag.t.bn}।`) : t(`“${rich.title.en}” would leave ${d.en} more, but: ${snag.t.en[0].toLowerCase() + snag.t.en.slice(1)}.`, `“${rich.title.bn}” নিলে ${d.bn} বেশি থাকত, তবে: ${snag.t.bn}।`); }
  const pt = (o: Option, k: string) => o.factors.find((x) => x.k === k)?.pts ?? 0;
  const why = (["safety", "speed", "ease"] as const).map((k) => ({ k, d: pt(top, k) - pt(rich, k) })).sort((a, b) => b.d - a.d)[0];
  const W = { safety: t("is safer", "বেশি নিরাপদ"), speed: t("is quicker", "দ্রুত হয়"), ease: t("is easier", "সহজ") }, w = why.d > 0 ? W[why.k] : t("fits what you told us better", "আপনার কথার সঙ্গে বেশি মেলে"), d = rich.net - top.net;
  return need === "loan" ? t(`The best fit ${w.en}. “${rich.title.en}” costs ${tk(d).en} less.`, `সবচেয়ে মানানসইটি ${w.bn}। “${rich.title.bn}” নিলে ${tk(d).bn} কম খরচ।`) : t(`The best fit ${w.en}. “${rich.title.en}” would leave ${tk(d).en} more.`, `সবচেয়ে মানানসইটি ${w.bn}। “${rich.title.bn}” নিলে ${tk(d).bn} বেশি থাকত।`);
}
interface Raw { o: Omit<Option, "score" | "factors">; money: number; safety: number; speed: number; ease: number; words: { money: T; safety: T; speed: T; ease: T }; chem?: boolean; kmv?: number; minus?: { t: T; pts: number }[] }
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const r10 = (n: number) => Math.round(n / 10) * 10;
function rank(raws: Raw[], ctx: Ctx, f: Fields): Option[] {
  const w = ctx.rules.weights, sum = w.money + w.safety + w.speed + w.ease || 1;
  const cheap = Math.min(...raws.filter((r) => !r.o.blocked).map((r) => r.o.cost));
  return raws.map((r) => {
    const fs: Factor[] = (["money", "safety", "speed", "ease"] as const).map((k) => ({ k, t: r.words[k], pts: Math.round((clamp(r[k]) * w[k] * 88) / sum) }));
    for (const m of r.minus ?? []) fs.push(m);
    if (f.noChem && r.chem) fs.push({ t: t("You asked for no spray", "আপনি স্প্রে চাননি"), pts: -30 });
    let memory: T | undefined;
    const mem = (k: PrefKey, ok: boolean, why: T) => { if (!memory && ctx.prefs.includes(k) && ok) { memory = why; fs.push({ t: t("Your saved preference", "আপনার জমা রাখা পছন্দ"), pts: 10 }); } };
    mem("noChem", r.chem === false, t("Applied because you prefer no spray", "কারণ আপনি স্প্রে ছাড়া পছন্দ করেন"));
    mem("cheap", r.o.cost === cheap, t("Applied because you prefer low cost", "কারণ আপনি কম খরচ পছন্দ করেন"));
    mem("near", r.kmv !== undefined && r.kmv <= 60, t("Applied because you prefer nearby", "কারণ আপনি কাছের জায়গা পছন্দ করেন"));
    mem("fast", r.speed >= 0.9, t("Applied because you prefer fast money", "কারণ আপনি দ্রুত টাকা পছন্দ করেন"));
    const score = r.o.blocked ? 0 : Math.max(1, Math.min(99, fs.reduce((a, b) => a + b.pts, 0)));
    return { ...r.o, factors: fs.sort((a, b) => Math.abs(b.pts) - Math.abs(a.pts)), score, memory };
  }).sort((a, b) => b.score - a.score || b.net - a.net);
}
export function weigher(f: Fields, b: BookOut, ctx: Ctx, land: number, kg: number, from: string): { options: Option[]; baseline: Baseline | null } {
  if (f.need === "problem" && f.crop && b.problems[0]) {
    const c = crop(f.crop), p = b.problems[0].p, sev = f.many === true ? 1 : f.many === false ? 0.6 : 0.8, loss = p.loss * sev;
    const value = f.qtyKg ? f.qtyKg * c.basePrice : land * c.yieldPerDec * 0.7 * c.basePrice, base = r10(value * (1 - loss));
    const list = TREATS.filter((x) => x.problems.includes(p.id)).map((x) => { const cost = Math.max(60, r10(x.costPerDec * land)); return { x, cost, net: r10(value * (1 - loss * (1 - x.effect))) - cost }; });
    const best = Math.max(...list.map((l) => l.net), base + 1);
    const raws: Raw[] = list.map(({ x, cost, net }) => {
      const chem = x.kind === "chemical", blocked = ctx.rules.blockUnsafe && f.days !== null && x.waitDays > f.days;
      return { chem, money: (net - base) / (best - base), safety: chem ? 0.3 : 1, speed: 1 - x.waitDays / 21, ease: 1 - cost / Math.max(...list.map((l) => l.cost)) * 0.7,
        o: { id: "O-" + x.id, ref: x.id, kind: x.kind, title: x.name, how: x.how, net, cost, wait: x.waitDays, cites: [p.id, x.id, c.kb],
          blocked: blocked ? t(`Not safe to sell in ${dy(f.days)}. This spray needs ${x.waitDays} days before harvest.`, `${bnDigits(String(f.days))} দিনে বিক্রি নিরাপদ নয়। এই স্প্রের পর ${bnDigits(String(x.waitDays))} দিন অপেক্ষা লাগে।`) : undefined,
          lines: [{ t: t("Crop value if nothing goes wrong", "ক্ষতি না হলে ফসলের দাম"), tk: r10(value) }, { t: t("Crop you may still lose", "তবু যা নষ্ট হতে পারে"), tk: -r10(value * loss * (1 - x.effect)) }, { t: t("Cost of this step", "এই কাজের খরচ"), tk: -cost }] },
        words: { money: t(`Saves about ${tk(net - base).en} compared with doing nothing`, `কিছু না করার চেয়ে প্রায় ${tk(net - base).bn} বাঁচায়`), safety: chem ? t("Needs a mask, gloves and care", "মাস্ক, গ্লাভস ও সাবধানতা লাগে") : t("No spray, safer for family and buyers", "স্প্রে নেই, পরিবার ও ক্রেতার জন্য নিরাপদ"), speed: x.waitDays ? t(`${x.waitDays} days to wait before selling`, `বিক্রির আগে ${bnDigits(String(x.waitDays))} দিন অপেক্ষা`) : t("You can sell without waiting", "অপেক্ষা ছাড়াই বিক্রি করা যায়"), ease: t(`Costs ${tk(cost).en}`, `খরচ ${tk(cost).bn}`) } };
    });
    return { options: rank(raws, ctx, f), baseline: { title: t("Do nothing", "কিছু না করলে"), net: base } };
  }
  if (f.need === "sell" && f.crop) {
    const c = crop(f.crop), gate = r10(kg * c.basePrice * 0.72);
    type S = { id: string; name: T; price: number; kmv: number; fee: number; hauls: boolean; pay: number; trust: number; block?: T; buyer?: string };
    const s: S[] = [
      ...BUYERS.filter((x) => x.crops.includes(c.id)).map((x) => { const d = km(from, x.district), pickup = d <= x.pickupKm; return { id: x.id, name: x.name, price: Math.round(c.basePrice * x.mult * 2) / 2, kmv: d, fee: 0, hauls: !pickup, pay: x.payDays, trust: x.onTime, buyer: x.id, block: kg < x.minKg ? t(`Buys from ${x.minKg} kg. You have ${kg} kg. Join with neighbours to reach it.`, `${bnDigits(String(x.minKg))} কেজি থেকে কেনে। আপনার আছে ${bnDigits(String(kg))} কেজি। প্রতিবেশীর সঙ্গে মিলে পূরণ করুন।`) : undefined }; }),
      ...MARKETS.map((m) => ({ id: m.id, name: m.name, price: priceNow(c.id, m), kmv: km(from, m.district), fee: m.fee, hauls: true, pay: 0, trust: 80 })),
    ];
    const list = s.map((x) => { const gross = r10(kg * x.price), hl = x.hauls ? haul(x.kmv, kg) : 0, spoil = x.hauls ? r10(gross * Math.min(0.3, (c.spoil * x.kmv) / 100)) : 0, fee = r10(gross * x.fee); return { x, gross, hl: r10(hl), spoil, fee, net: gross - r10(hl) - spoil - fee }; });
    const okay = list.filter((l) => !l.x.block), best = Math.max(...okay.map((l) => l.net), gate + 1), worst = Math.min(...okay.map((l) => l.net), gate);
    const raws: Raw[] = list.map(({ x, gross, hl, spoil, fee, net }) => ({
      kmv: x.kmv, money: (net - worst) / (best - worst || 1), safety: (x.trust - 70) / 28, speed: 1 - x.pay / 8, ease: x.hauls ? 1 - x.kmv / 300 : 1,
      o: { id: "O-" + x.id, ref: x.id, kind: x.buyer ? "buyer" : "market", title: x.name, how: x.buyer ? (x.hauls ? t(`You take the crop there, about ${x.kmv} km.`, `আপনাকে পৌঁছে দিতে হবে, প্রায় ${bnDigits(String(x.kmv))} কিমি।`) : t("The buyer collects from your farm.", "ক্রেতা খামার থেকে নিয়ে যাবেন।")) : t(`Take it to the market, about ${x.kmv} km.`, `বাজারে নিয়ে যান, প্রায় ${bnDigits(String(x.kmv))} কিমি।`), net, cost: hl + fee + spoil, wait: x.pay, blocked: x.block, buyerId: x.buyer, price: x.price, cites: [x.id, c.kb],
        lines: [{ t: t(`${N(kg).en} kg at Tk ${x.price}`, `${N(kg).bn} কেজি, দর ৳${bnDigits(String(x.price))}`), tk: gross }, { t: t("Transport", "পরিবহন"), tk: -hl }, { t: t("Crop spoiled on the way", "পথে নষ্ট"), tk: -spoil }, { t: t("Market fee", "বাজার ফি"), tk: -fee }] },
      words: { money: t(`${tk(net - gate).en} ${net >= gate ? "more" : "less"} than the farm-gate trader`, `বাড়ির ফড়িয়ার চেয়ে ${tk(Math.abs(net - gate)).bn} ${net >= gate ? "বেশি" : "কম"}`), safety: x.buyer ? t(`Paid on time in ${x.trust}% of demo deals`, `ডেমো লেনদেনের ${bnDigits(String(x.trust))}% সময়মতো টাকা দিয়েছে`) : t("Cash in hand, but the price can move", "নগদ টাকা, তবে দর বদলাতে পারে"), speed: x.pay ? t(`Money in ${dy(x.pay)}`, `${bnDigits(String(x.pay))} দিনে টাকা`) : t("Money the same day", "সেদিনই টাকা"), ease: x.hauls ? t(`${x.kmv} km to travel`, `${bnDigits(String(x.kmv))} কিমি যেতে হবে`) : t("Collected from your farm", "খামার থেকে নিয়ে যায়") },
    }));
    return { options: rank(raws, ctx, f).slice(0, 8), baseline: { title: t("Sell to the farm-gate trader", "বাড়িতে ফড়িয়ার কাছে বেচলে"), net: gate } };
  }
  if (f.need === "plant") {
    const m = f.month && f.month > 0 ? f.month : ((new Date(ctx.now).getUTCMonth() + (f.month === -1 ? 1 : 0)) % 12) + 1;
    const list = CROPS.map((c) => ({ c, cost: r10(land * c.costPerDec), gross: r10(land * c.yieldPerDec * c.basePrice * 0.72), ok: c.sow.includes(m) })).map((l) => ({ ...l, net: l.gross - l.cost }));
    if (!list.some((l) => l.ok)) return { options: [], baseline: null };
    const seen = list.filter((l) => l.ok), best = Math.max(...seen.map((l) => l.net)), worst = Math.min(...seen.map((l) => l.net)), ref = seen.find((l) => l.c.id === "rice") ?? seen.reduce((a, b) => (a.net < b.net ? a : b));
    const raws: Raw[] = list.filter((l) => l.ok || l.c.id === f.crop).map(({ c, cost, gross, net, ok }) => ({
      money: (net - worst) / (best - worst || 1), safety: c.risk === 1 ? 1 : c.risk === 2 ? 0.6 : 0.25, speed: 1 - (c.days - 80) / 90, ease: 1 - cost / Math.max(...seen.map((l) => l.cost)),
      minus: [...(f.money && cost > f.money ? [{ t: t(`Costs more than your ${tk(f.money).en}`, `আপনার ${tk(f.money).bn}-এর চেয়ে খরচ বেশি`), pts: -35 }] : []), ...(f.crop === c.id ? [{ t: t("You asked about this crop", "আপনি এই ফসলের কথা বলেছেন"), pts: 8 }] : [])],
      o: { id: "O-" + c.kb, ref: c.kb, kind: "crop", title: c.name, how: t(`${c.needs.en}. Ready in about ${c.days} days.`, `${c.needs.bn}। প্রায় ${bnDigits(String(c.days))} দিনে ফসল।`), net, cost, wait: c.days, cites: [c.kb],
        blocked: ok ? undefined : t(`${MONTH_NAMES[m - 1].en} is not a planting month for this crop.`, `${MONTH_NAMES[m - 1].bn} এই ফসল লাগানোর মাস নয়।`),
        lines: [{ t: t("Expected sale", "সম্ভাব্য বিক্রি"), tk: gross }, { t: t("Seed, fertiliser, labour, water", "বীজ, সার, মজুর, পানি"), tk: -cost }] },
      words: { money: t(`May leave ${tk(net).en} after costs`, `খরচ বাদে ${tk(net).bn} থাকতে পারে`), safety: c.risk === 1 ? t("Low risk of loss", "ক্ষতির ঝুঁকি কম") : c.risk === 2 ? t("Some risk of loss", "কিছু ঝুঁকি আছে") : t("High risk: needs close care", "ঝুঁকি বেশি: যত্ন লাগে"), speed: t(`Ready in ${c.days} days`, `${bnDigits(String(c.days))} দিনে ফসল`), ease: t(`Needs ${tk(cost).en} to start`, `শুরুতে ${tk(cost).bn} লাগে`) },
    }));
    return { options: rank(raws, ctx, f), baseline: { title: t(`Usual choice: ${ref.c.name.en}`, `সাধারণ পছন্দ: ${ref.c.name.bn}`), net: ref.net } };
  }
  if (f.need === "loan" && f.money) {
    const amt = f.money, months = f.crop ? Math.ceil(crop(f.crop).days / 30) : 5, dadon = r10(amt * 0.35);
    const raws: Raw[] = LOANS.map((l) => {
      const cost = r10((amt * l.ratePct * months) / 1200), miss = l.papers.filter((p) => !ctx.papers.includes(p));
      const late = f.days !== null && l.days > f.days;
      return { money: 1 - cost / dadon, safety: 1 - l.ratePct / 40, speed: 1 - l.days / 24, ease: 1 - miss.length / l.papers.length,
        minus: late ? [{ t: t(`Takes ${l.days} days, later than you need`, `${bnDigits(String(l.days))} দিন লাগে, আপনার দরকারের পরে`), pts: -20 }] : [],
        o: { id: "O-" + l.id, ref: l.id, kind: "loan", title: l.name, how: l.about, net: -cost, cost, wait: l.days, cites: [l.id], blocked: amt > l.maxTk ? t(`Lends up to ${tk(l.maxTk).en}.`, `সর্বোচ্চ ${tk(l.maxTk).bn} দেয়।`) : undefined,
          lines: [{ t: t("You receive", "আপনি পাবেন"), tk: amt }, { t: t(`You pay back after ${months} months`, `${bnDigits(String(months))} মাস পরে ফেরত`), tk: -(amt + cost) }] },
        words: { money: t(`Extra cost ${tk(cost).en}`, `বাড়তি খরচ ${tk(cost).bn}`), safety: t("You stay free to choose your buyer", "ক্রেতা বাছার স্বাধীনতা থাকে"), speed: t(`Money in about ${l.days} days`, `প্রায় ${bnDigits(String(l.days))} দিনে টাকা`), ease: miss.length ? t(`Still needed: ${miss.map((p) => PAPERS[p].en).join(", ")}`, `এখনও লাগবে: ${miss.map((p) => PAPERS[p].bn).join(", ")}`) : t("You have every paper", "সব কাগজ আছে") } };
    });
    return { options: rank(raws, ctx, f), baseline: { title: t("Advance from a trader (dadon)", "মহাজনের দাদন নিলে"), net: -dadon } };
  }
  return { options: [], baseline: null };
}

/* ---------- 4. Guard (Pahara): rules, gaps, conflicts ---------- */
export function guard(l: ListenerOut, f: Fields, opts: Option[], b: BookOut, ctx: Ctx, missing: T[]): { flags: Flag[]; confidence: number } {
  const flags = [...l.flags];
  const blocked = opts.filter((o) => o.blocked).length;
  if (f.need === "problem" && blocked) flags.push({ level: "warn", rule: "KR-01", t: t("Some sprays are locked because you want to sell soon. Selling too early can harm people and lose buyers.", "আপনি শিগগির বিক্রি করবেন, তাই কিছু স্প্রে বন্ধ রাখা হয়েছে। আগে বিক্রি করলে মানুষের ক্ষতি হতে পারে।") });
  if (f.need === "problem" && opts.some((o) => o.kind === "chemical")) flags.push({ level: "info", rule: "KR-02", t: t("We never give spray amounts. The officer and the product label decide.", "আমরা স্প্রের মাত্রা বলি না। কর্মকর্তা ও মোড়কের লেখা দেখে ঠিক হবে।") });
  if (f.need === "loan" && f.money && f.money > ctx.rules.loanHold) flags.push({ level: "block", rule: "KR-06", t: t("This is a large loan, so an officer checks it first.", "ঋণ বড়, তাই কর্মকর্তা আগে দেখবেন।") });
  if (f.need === "sell" && ctx.safeUntil && ctx.safeUntil.crop === f.crop && ctx.safeUntil.date > ctx.now) flags.push({ level: "block", rule: "KR-01", t: t(`You sprayed this crop. Do not sell before ${ctx.safeUntil.date.slice(0, 10)}.`, `এই ফসলে স্প্রে হয়েছে। ${bnDigits(ctx.safeUntil.date.slice(0, 10))}-এর আগে বিক্রি করবেন না।`) });
  let c = 88 - missing.length * 8;
  if (f.need === "problem" && b.problems[0]) { c = 38 + b.problems[0].match * 52 - missing.length * 4; if (b.problems[1] && b.problems[0].match - b.problems[1].match < 0.1) { c -= 14; flags.push({ level: "warn", rule: "KR-05", t: t(`It could also be: ${b.problems[1].p.name.en}. Ask the officer to look.`, `এটিও হতে পারে: ${b.problems[1].p.name.bn}। কর্মকর্তাকে দেখতে বলুন।`) }); } if (f.signs.length < 2 && !l.named) c -= 8; }
  const confidence = Math.round(Math.max(15, Math.min(94, c)));
  if (confidence < ctx.rules.minConfidence) flags.push({ level: "warn", rule: "KR-05", t: t("We are not sure enough. An officer will look before anything else.", "আমরা যথেষ্ট নিশ্চিত নই। কর্মকর্তা আগে দেখবেন।") });
  return { flags, confidence };
}

/* ---------- Orchestrator (Matbor) ---------- */
export const AGENTS: Record<StepId | "head", { name: T; job: T }> = {
  head: { name: t("Coordinator", "মাতব্বর"), job: t("Takes your message and calls the four helpers in order.", "আপনার কথা নিয়ে চার সহকারীকে পরপর ডাকে।") },
  listener: { name: t("Listener", "শ্রোতা"), job: t("Reads your words", "আপনার কথা পড়ে") },
  book: { name: t("Field Book", "মাঠের খাতা"), job: t("Finds matching records", "মিল আছে এমন তথ্য খোঁজে") },
  weigher: { name: t("Weigher", "কয়াল"), job: t("Weighs each choice in taka", "প্রতিটি পথ টাকায় মাপে") },
  guard: { name: t("Guard", "পাহারাদার"), job: t("Checks safety and gaps", "নিরাপত্তা ও ফাঁক দেখে") },
};
const EMPTY: Fields = { need: null, crop: null, signs: [], landDec: null, qtyKg: null, days: null, district: null, money: null, month: null, many: null, noChem: false, cheap: false, near: false, fast: false, sellToo: false };
export const NEEDS: Record<Need, T> = { problem: t("Crop problem", "ফসলের সমস্যা"), sell: t("Sell my crop", "ফসল বিক্রি"), plant: t("What to plant", "কী লাগাব"), loan: t("Loan", "ঋণ") };

export function run(raw: string, ctx: Ctx): Result {
  const text = raw.trim();
  const mk = (r: Partial<Result>): Result => ({ outcome: "notsure", fields: EMPTY, heard: [], missing: [], steps: [], options: [], baseline: null, diagnosis: [], flags: [], confidence: 0, message: t("", ""), ...r });
  if (!text) return mk({ message: t("Write one sentence about your crop first.", "আগে আপনার ফসল নিয়ে এক বাক্য লিখুন।") });
  const l = listener(text.slice(0, MAX_TEXT));
  const f: Fields = { ...l.fields, ...ctx.overrides };
  if (ctx.overrides?.crop) l.crops = [ctx.overrides.crop];
  if (l.danger) return mk({ outcome: "emergency", fields: f, flags: [{ level: "block", rule: "KR-04", t: t("A person may be in danger. This comes before any crop.", "একজন মানুষ বিপদে থাকতে পারেন। ফসলের আগে এটি।") }], steps: [{ id: "listener", input: text, output: t("Heard danger to a person", "মানুষের বিপদের কথা শুনেছি") }, { id: "guard", input: "danger", output: t("Stopped everything else", "বাকি সব থামিয়েছি") }], message: l.self ? t("You matter more than any crop or loan. Please call 999 now, or go to someone you trust and stay with them. You do not have to face this alone.", "যেকোনো ফসল বা ঋণের চেয়ে আপনার জীবন বড়। এখনই ৯৯৯-এ ফোন করুন, বা বিশ্বাসের কারও কাছে যান ও তাঁর সঙ্গে থাকুন। আপনি একা নন।") : t("Get help now. Call 999. Move the person to fresh air, take off sprayed clothes, and bring the product packet to the hospital.", "এখনই সাহায্য নিন। ৯৯৯-এ ফোন করুন। তাঁকে খোলা বাতাসে নিন, স্প্রে লাগা কাপড় খুলুন, ওষুধের মোড়ক হাসপাতালে নিয়ে যান।") });

  /* borrow from the saved farm only when the text does not describe someone or something else */
  const P = l.otherPerson ? null : ctx.profile;
  if (!f.crop && !f.otherCrop && P && (f.need === "problem" || f.need === "sell") && (/\b(my|the) (crop|field|plant|plants|harvest)\b|আমার (ফসল|খেত|ক্ষেত|জমি|গাছ)/i.test(text)) && P.own) f.crop = P.crop;
  const cropFromText = l.crops.length > 0;
  const same = P && (!f.crop || P.crop === f.crop) && (!f.district || P.district === f.district);
  const heard: Heard[] = [], missing: T[] = [];
  const say = (key: string, label: T, value: T, from: Heard["from"]) => heard.push({ key, label, value, from });
  if (f.need) say("need", t("Need", "প্রয়োজন"), NEEDS[f.need], "text");
  if (f.crop) say("crop", t("Crop", "ফসল"), crop(f.crop).name, cropFromText ? "text" : "profile");
  if (f.signs.length) say("signs", t("Signs", "লক্ষণ"), t(f.signs.map((s) => SIGNS[s].en).join(", "), f.signs.map((s) => SIGNS[s].bn).join(", ")), "text");
  let land = f.landDec ?? 0;
  if (land) say("land", t("Land", "জমি"), t(`${land} decimal`, `${bnDigits(String(land))} শতক`), "text");
  else if (f.need !== "loan" && !(f.qtyKg && f.need !== "plant")) {
    if (same && P && (f.need !== "plant" || !l.otherPerson)) { land = P.landDec; say("land", t("Land", "জমি"), t(`${land} decimal`, `${bnDigits(String(land))} শতক`), "profile"); }
    else { land = 10; missing.push(t("Land size", "জমির মাপ")); say("land", t("Land", "জমি"), t("10 decimal", "১০ শতক"), "assumed"); }
  }
  let kg = f.qtyKg ?? 0;
  if (kg) say("qty", t("Amount", "পরিমাণ"), t(`${N(kg).en} kg`, `${N(kg).bn} কেজি`), "text");
  else if (f.need === "sell" && f.crop) { kg = Math.max(20, Math.round((land * crop(f.crop).yieldPerDec * 0.25) / 10) * 10); missing.push(t("Amount to sell", "কত বিক্রি করবেন")); say("qty", t("Amount", "পরিমাণ"), t(`${N(kg).en} kg`, `${N(kg).bn} কেজি`), "assumed"); }
  let from = f.district ?? "";
  if (from) say("district", t("District", "জেলা"), DISTRICTS[from].name, "text");
  else if (f.need === "sell") { if (P) { from = P.district; say("district", t("District", "জেলা"), DISTRICTS[from].name, "profile"); } else { from = "dhaka"; missing.push(t("District", "জেলা")); say("district", t("District", "জেলা"), DISTRICTS.dhaka.name, "assumed"); } }
  if (f.days !== null) say("days", f.need === "loan" ? t("Needed in", "দরকার") : t("Sell in", "বিক্রি"), t(`${dy(f.days)}`, `${bnDigits(String(f.days))} দিনে`), "text");
  if (f.money) say("money", t("Money", "টাকা"), tk(f.money), "text");
  if (f.month && f.month > 0) say("month", t("Month", "মাস"), MONTH_NAMES[f.month - 1], "text");
  if (f.noChem) say("nochem", t("Wish", "ইচ্ছা"), t("No spray", "স্প্রে ছাড়া"), "text");
  const s1 = { id: "listener" as const, input: l.text, output: heard.length ? t(`Understood ${heard.filter((h) => h.from === "text").length} details`, `${bnDigits(String(heard.filter((h) => h.from === "text").length))}টি তথ্য বুঝেছি`) : t("Could not find a crop or need", "ফসল বা প্রয়োজন পাইনি") };
  const base = { fields: f, heard, missing, steps: [s1], flags: l.flags };

  if (f.otherCrop && !cropFromText && !ctx.overrides?.crop && f.need !== "loan" && f.need !== "plant")
    return mk({ ...base, message: t(`Not sure. We have no records for ${f.otherCrop} yet, so we will not guess. You can still send this to an officer.`, `নিশ্চিত নই। এই ফসল বা প্রাণীর তথ্য আমাদের কাছে নেই, তাই আন্দাজ করব না। চাইলে কর্মকর্তার কাছে পাঠাতে পারেন।`) });
  if (!f.need && !f.crop) return mk({ ...base, message: t("Not sure what you need. Name the crop and say what you see, or what you want to do.", "কী দরকার বুঝতে পারিনি। ফসলের নাম লিখুন, আর কী দেখছেন বা কী করতে চান বলুন।"), outcome: "notsure" });
  if (!f.need) return mk({ ...base, outcome: "ask", ask: { field: "need", q: t("What do you need for this crop?", "এই ফসলের জন্য কী দরকার?") }, message: t("One quick question.", "একটি ছোট প্রশ্ন।") });
  if ((f.need === "problem" || f.need === "sell") && !f.crop) return mk({ ...base, outcome: "ask", ask: { field: "crop", q: t("Which crop is it?", "কোন ফসল?") }, message: t("One quick question.", "একটি ছোট প্রশ্ন।") });
  if (f.need === "problem" && l.animal) return mk({ ...base, outcome: "notsure", message: t("Not sure. Our records cover insects, disease, water and soil, not animals such as rats or birds. An officer can help.", "নিশ্চিত নই। আমাদের তথ্য পোকা, রোগ, পানি ও মাটি নিয়ে, ইঁদুর বা পাখি নিয়ে নয়। কর্মকর্তা সাহায্য করতে পারেন।") });
  if (f.need === "problem" && !f.signs.length && !l.named) return mk({ ...base, outcome: "ask", ask: { field: "signs", q: t("What do you see on the plant?", "গাছে কী দেখছেন?") }, message: t("One quick question.", "একটি ছোট প্রশ্ন।") });
  if (f.need === "loan" && !f.money) { f.money = land || (P && P.landDec) ? r10((land || P!.landDec) * crop(f.crop ?? P?.crop ?? "rice").costPerDec) : 20000; missing.push(t("Loan amount", "ঋণের পরিমাণ")); say("money", t("Money", "টাকা"), tk(f.money), "assumed"); }

  const b = book(f, l.named);
  const s2 = { id: "book" as const, input: `${f.need} / ${f.crop ?? "-"}`, output: b.ids.length ? t(`Found ${b.ids.length} records: ${b.ids.slice(0, 4).join(", ")}${b.ids.length > 4 ? "…" : ""}`, `${bnDigits(String(b.ids.length))}টি তথ্য পেয়েছি: ${b.ids.slice(0, 4).join(", ")}${b.ids.length > 4 ? "…" : ""}`) : t("No matching record", "মিল আছে এমন তথ্য নেই") };
  if (!b.ids.length) return mk({ ...base, steps: [s1, s2], message: t("Not sure. These signs do not match any record for this crop. Send it to an officer to look.", "নিশ্চিত নই। এই লক্ষণ এই ফসলের কোনো তথ্যের সঙ্গে মেলে না। কর্মকর্তাকে দেখতে পাঠান।") });
  const { options, baseline } = weigher(f, b, ctx, land, kg, from);
  if (!options.length) return mk({ ...base, steps: [s1, s2], message: t("Not sure. Our records cover planting from September to February only.", "নিশ্চিত নই। আমাদের তথ্য শুধু সেপ্টেম্বর থেকে ফেব্রুয়ারির চাষ নিয়ে।") });
  const g = guard(l, f, options, b, ctx, missing);
  const usable = options.filter((o) => !o.blocked);
  return {
    outcome: "ok", fields: f, heard, missing, options, baseline, flags: g.flags, confidence: g.confidence,
    diagnosis: b.problems.map((p) => ({ id: p.p.id, name: p.p.name, about: p.p.about, match: Math.round(p.match * 100) })),
    steps: [s1, s2, { id: "weigher", input: b.ids.join(","), output: t(`Weighed ${options.length} choices`, `${bnDigits(String(options.length))}টি পথ মেপেছি`) }, { id: "guard", input: options.map((o) => o.ref).join(","), output: g.flags.some((x) => x.level === "block") ? t("Held for an officer", "কর্মকর্তার জন্য থামানো") : options.length - usable.length ? t(`Locked ${options.length - usable.length === 1 ? "1 choice" : options.length - usable.length + " choices"}`, `${bnDigits(String(options.length - usable.length))}টি পথ বন্ধ করেছি`) : t("No danger found", "বিপদ পাইনি") }],
    message: usable.length ? headline(usable, f.need) : t("Every choice is locked right now. See why, or change your details.", "এখন সব পথ বন্ধ। কারণ দেখুন বা তথ্য বদলান।"),
  };
}
