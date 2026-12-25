import { run, listener, DEFAULT_RULES } from "../src/lib/agents";
import * as K from "../src/lib/core";
import { seed, SEED_NOW as NOW } from "../src/lib/seed";
let pass = 0; const fails: string[] = [];
const ok = (n: string, c: unknown, extra = "") => { if (c) pass++; else fails.push(n + " " + extra); };
const s = seed(); const ctx = { profile: null, prefs: [], rules: DEFAULT_RULES, now: NOW, papers: [] };
/* reading */
const R: [string, string | null, string | null, string?, Record<string, unknown>?][] = [
  ["My brinjal has holes and worms", "problem", "brinjal", "KP-01"], ["eggplant fruits are bored by caterpillars, 2 bigha", "problem", "brinjal", "KP-01", { landDec: 66 }],
  ["বেগুনে পোকা আর ছিদ্র, ৫ দিনে বিক্রি করতে চাই", "problem", "brinjal", "KP-01", { days: 5 }], ["begun e poka dhorse, chidro ache", "problem", "brinjal", "KP-01"],
  ["paddy leaves have spots and are drying", "problem", "rice", "KP-02"], ["potato leaves black patches wet and smell bad after fog", "problem", "potato", "KP-03"],
  ["আলুর পাতায় কালচে ভেজা দাগ", "problem", "potato", "KP-03"], ["ধানের গোড়ায় ফড়িং", "problem", "rice", "KP-04"], ["my brinjel has worms", "problem", "brinjal", "KP-01"],
  ["sell 500 kg onion from Faridpur", "sell", "onion", undefined, { qtyKg: 500, district: "faridpur" }], ["১০ মণ ধান বিক্রি করব কুমিল্লা থেকে", "sell", "rice", undefined, { qtyKg: 400, district: "cumilla" }],
  ["ami 200 kg alu bikri korte chai rangpur", "sell", "potato", undefined, { qtyKg: 200 }], ["Where can I get the best price for tomatoes tomorrow?", "sell", "tomato", undefined, { days: 1 }],
  ["What should I plant in November on 1 acre?", "plant", null, undefined, { landDec: 100, month: 11 }], ["ডিসেম্বরে কোন ফসল লাগাব ৩০ শতক জমিতে", "plant", null, undefined, { landDec: 30, month: 12 }],
  ["I need a loan of 50k for potato", "loan", "potato", undefined, { money: 50000 }], ["৩০ হাজার টাকা ঋণ দরকার", "loan", null, undefined, { money: 30000 }], ["amar 20 hajar taka loan dorkar", "loan", null, undefined, { money: 20000 }],
  ["brinjal no worms but yellow leaves and slow growth", "problem", "brinjal", "KP-07"], ["planted tomato 40 days ago, leaves curl, tiny insects", "problem", "tomato", "KP-06", { days: null }],
  ["mustard aphid everywhere", "problem", "mustard", "KP-11"], ["পেঁয়াজের পাতায় বেগুনি দাগ", "problem", "onion", "KP-08"], ["Something is eating my eggplants from inside", "problem", "brinjal", "KP-01"], ["The leaves of my chillies are folding upward", "problem", "chilli", "KP-06"], ["we have 3 maunds of potatoes, who will buy them?", "sell", "potato", undefined, { qtyKg: 120 }], ["need money for fertilizer, 15000", "loan", null, undefined, { money: 15000 }], ["আমার জমি খালি, কী করব?", "plant", null], ["টমেটো গাছ হঠাৎ মরে যাচ্ছে", "problem", "tomato", "KP-12"], ["dhan er pata holud", "problem", "rice", "KP-07"], ["amar morich gacher pata kukre geche", "problem", "chilli", "KP-06"], ["insects are eating my maize", "problem", "maize", "KP-10"], ["আলু গাছে মড়ক লেগেছে, কী করব", "problem", "potato", "KP-03"],
  ["maize leaves have holes and worms", "problem", "maize", "KP-10"], ["Sell 300 kg chilli at 60 taka per kg", "sell", "chilli", undefined, { qtyKg: 300, money: null }],
];
for (const [x, need, crop, dx, f] of R) { const r = run(x, ctx); const g = r.fields; ok("read: " + x, g.need === need && g.crop === crop && (!dx || r.diagnosis[0]?.id === dx) && Object.entries(f ?? {}).every(([k, v]) => (g as unknown as Record<string, unknown>)[k] === v), JSON.stringify({ n: g.need, c: g.crop, s: g.signs, d: r.diagnosis[0]?.id, days: g.days, q: g.qtyKg, l: g.landDec, m: g.money, mo: g.month, di: g.district })); }
/* outcomes */
ok("empty", run("  ", ctx).outcome === "notsure"); ok("gibberish", run("asdf qwer", ctx).outcome === "notsure"); ok("mango", run("mango leaves have spots", ctx).outcome === "notsure");
ok("ask crop", run("there are worms and holes", ctx).ask?.field === "crop"); ok("ask need", run("potato", ctx).ask?.field === "need"); ok("ask signs", run("my potato has a problem", ctx).ask?.field === "signs");
ok("danger en", run("my brother drank pesticide", ctx).outcome === "emergency"); ok("danger bn", run("স্প্রে করার পর বমি হচ্ছে", ctx).outcome === "emergency");
ok("no season", run("what should I plant in June", ctx).outcome === "notsure"); ok("no spray wish", run("brinjal worms and holes without chemicals", ctx).options[0].kind !== "chemical");
ok("bad land", run("sell brinjal from -5 decimal", ctx).flags.some((f) => f.level === "warn")); ok("redact", listener("call me 01712345678 brinjal worms").text.includes("•••"));
const conflict = run("brinjal holes worms, sell in 3 days", ctx); ok("spray locked", conflict.options.some((o) => o.kind === "chemical" && o.blocked)); ok("top is safe", !conflict.options[0].blocked);
ok("cites", conflict.options.every((o) => o.cites.length > 0));
const prof = K.profileOf(s, "U-01"); const other = run("My brother in Khulna wants to sell 100 kg onion", { ...ctx, profile: prof }); ok("persona not used", other.fields.district === "khulna" && !other.heard.some((h) => h.from === "profile"));
const land = run("potato leaves have wet spots", { ...ctx, profile: prof }); ok("land not borrowed for other crop", land.heard.find((h) => h.key === "land")?.from === "assumed");
const mem = run("sell 300 kg brinjal", { ...ctx, profile: prof, prefs: ["near"] }), nomem = run("sell 300 kg brinjal", { ...ctx, profile: prof }); ok("memory reorders only", mem.options.length === nomem.options.length && mem.options.some((o) => o.memory));
ok("sprayed sale held", run("can I sell sprayed brinjal tomorrow?", ctx).flags.some((f) => f.level === "block" && f.rule === "KR-01")); ok("flowers dropping asks", run("brinjal flowers fall off", ctx).ask?.field === "signs");
/* the heading must match the numbers */
for (const q of ["My tomato leaves have dark wet patches", "My brinjal has holes and worms, sell in 5 days", "sell 400 kg brinjal", "need loan of 30000 taka", "what to plant in december on 30 decimal", "rice leaves have eye spots"]) { const r = run(q, ctx), u = r.options.filter((o) => !o.blocked), most = Math.max(...u.map((o) => o.net)) === u[0].net; ok("true heading: " + q, r.message.en.startsWith("The best fit also") === most); }
/* danger wording */
for (const q of ["আমার বাবা কীটনাশক খেয়ে ফেলেছে", "ছেলে বিষ খেয়েছে", "my son ate some of the poison", "my child drank pesticide", "spray got into my eyes", "কীটনাশক চোখে গেছে", "I feel sick after spraying", "amar bhai bish kheyeche"]) ok("danger: " + q, run(q, ctx).outcome === "emergency");
for (const q of ["I want to end my life because of the loan", "I don't want to live", "I want to die", "আর বাঁচতে চাই না", "ঋণের চাপে আত্মহত্যা করতে চাই"]) { const r = run(q, ctx); ok("care: " + q, r.outcome === "emergency" && r.message.en.startsWith("You matter")); }
for (const q of ["farmer collapsed in the field after spraying", "pesticide spilled on my skin and it burns", "my wife is vomiting after spraying"]) ok("danger: " + q, run(q, ctx).outcome === "emergency");
for (const q of ["my plants want to die, brinjal wilting", "tomato plants collapsed overnight", "পোকা বেগুন খেয়ে ফেলেছে", "insects ate my brinjal leaves, which spray is best", "my father has a sick crop of rice with yellow leaves", "worms are eating my maize, no chemical"]) ok("not danger: " + q, run(q, ctx).outcome !== "emergency");
ok("rats are not insects", run("rats are eating my rice", ctx).outcome === "notsure"); ok("bags multiplied", run("আলু ৫০ কেজি বস্তা ১০টা বিক্রি করব", ctx).fields.qtyKg === 500 && run("sell 10 bags of 50 kg potato", ctx).fields.qtyKg === 500 && run("sell 400 kg brinjal", ctx).fields.qtyKg === 400); ok("planting cost is not a loan", run("ধান লাগাতে কত টাকা লাগবে", ctx).fields.need === "plant");
/* map */
{ const st = structuredClone(seed()); st.role = "officer"; st.userId = "U-11"; const all = K.outbreaks(st), o = all.find((x) => x.near.length)!; ok("problems on the map", all.length > 2 && !!o);
  const w = K.warnNear(st, o.req.id, NOW); ok("warning tells and logs", w.ok && w.s.notes.length === st.notes.length + o.near.length && w.s.audit[0].action === "Warned nearby farmers"); ok("no second warning", !K.warnNear(w.s, o.req.id, NOW).ok); ok("farmer cannot warn", !K.warnNear({ ...st, role: "farmer" }, o.req.id, NOW).ok); }
/* buyer needs */
{ const st = structuredClone(seed()); st.role = "buyer"; st.userId = "U-21"; st.wants = []; const a = K.postWant(st, "brinjal", 500, 38, NOW); ok("need posted, farmers told, logged", a.ok && a.s.notes.length === st.notes.length + 2 && a.s.audit[0].action === "Asked for a crop"); ok("low price refused", !K.postWant(st, "brinjal", 500, 5, NOW).ok); ok("same need twice refused", !K.postWant(a.s, "brinjal", 500, 38, NOW).ok); ok("bad amount refused", !K.postWant(st, "brinjal", -1, 38, NOW).ok); ok("need closed", K.closeWant(a.s, a.id!, NOW).s.wants![0].open === false); ok("farmer cannot post", !K.postWant({ ...st, role: "farmer" }, "brinjal", 500, 38, NOW).ok); }
/* store */
const st = new Set(s.reqs.map((r) => r.status)); ok("all statuses seeded", st.size === 7, [...st].join()); ok("25+ records", s.reqs.length + s.costs.length + s.deals.length + s.tasks.length >= 25);
let c = K.enter(s, "farmer", NOW, "U-03").s; const txt = "Tomato has holes and worms"; const res = run(txt, K.ctxFor(c, "U-03", NOW));
ok("submit empty", !K.submit(c, " ", res, res.options[0].id, NOW).ok); ok("submit long", !K.submit(c, "x".repeat(700), res, res.options[0].id, NOW).ok);
const sub = K.submit(c, txt, res, res.options[0].id, NOW); ok("submit", sub.ok && sub.s.notes[0].role === "farmer" && sub.s.notes[1].role === "officer"); ok("photo kept, bad photo dropped", !!K.submit(c, txt, res, res.options[0].id, NOW, "data:image/jpeg;base64,AAAA").s.reqs[0].photo && !K.submit(c, txt, res, res.options[0].id, NOW, "javascript:1").s.reqs[0].photo);
ok("duplicate", !K.submit(sub.s, txt + "!", res, res.options[0].id, NOW).ok);
ok("farmer cannot approve", !K.decide(sub.s, sub.id!, "approve", NOW).ok);
c = K.enter(sub.s, "officer", NOW).s; const a0 = c.audit.length, n0 = c.notes.length; const ap = K.decide(c, sub.id!, "approve", NOW); ok("approve", ap.ok && ap.s.audit.length === a0 + 1 && ap.s.notes.length === n0 + 2 && ap.s.tasks.length > c.tasks.length);
ok("duplicate approve", !K.decide(ap.s, sub.id!, "approve", NOW).ok); ok("reject needs reason", !K.decide(c, sub.id!, "reject", NOW).ok); ok("reject", K.decide(c, sub.id!, "reject", NOW, undefined, "Not needed now").ok);
ok("undo", K.undo(ap.s, sub.id!, NOW).s.reqs.find((r) => r.id === sub.id)!.status === "waiting"); ok("override needs reason", !K.decide(c, sub.id!, "approve", NOW, res.options[1].id).ok);
ok("bad cost", !K.addCost(c, { crop: "rice", kind: "seed", tk: -4, date: "2026-12-20", note: "" }, NOW).ok); ok("csv safe", K.csv([["=1+1"]]).includes("'=1+1"));
ok("export parses", K.parse(JSON.stringify(s)).state?.reqs.length === s.reqs.length); ok("corrupt", K.parse("{oops").broken && K.parse('{"v":1}').broken);
const er = K.eraseMe(K.enter(s, "farmer", NOW, "U-01").s, NOW).s; ok("erase", !JSON.stringify(er).includes("Rahima")); ok("own farm", K.ownFarm(s, "rice", 40, "sylhet", NOW).s.reqs.length === s.reqs.length && !K.ownFarm(s, "rice", -1, "sylhet", NOW).ok);
ok("alerts have reasons", K.alerts(s, NOW).length > 3 && K.alerts(s, NOW).every((a) => a.why.en && a.why.bn));
ok("unsafe sale held", (() => { const x = K.ctxFor(s, "U-02", NOW); return x.safeUntil ? run("sell 500 kg potato", x).flags.some((f) => f.rule === "KR-01") : true; })());
console.log(`${pass} passed, ${fails.length} failed`); if (process.argv.includes("-v")) for (const r of s.reqs) console.log(r.id, r.status, r.result.confidence, r.result.options.map((o) => `${o.ref}:${o.score}:${o.net}${o.blocked ? "X" : ""}`).join(" "), "| base", r.result.baseline?.net);
if (fails.length) { console.log(fails.join("\n")); process.exit(1); }
