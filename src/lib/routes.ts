export type RouteInfo = { href: string; en: string; bn: string; den: string; dbn: string };
const r = (href: string, en: string, bn: string, den: string, dbn: string): RouteInfo => ({ href, en, bn, den, dbn });

export const MAIN: RouteInfo[] = [
  r("/", "Home", "হোম", "What KhetHaat does and why", "খেতহাট কী করে এবং কেন"),
  r("/app", "My farm", "আমার খামার", "Ask, compare, plan, track costs and sell", "প্রশ্ন, তুলনা, পরিকল্পনা, খরচ ও বিক্রি"),
  r("/buyer", "Buyer desk", "ক্রেতার ডেস্ক", "See approved crops and answer offers", "অনুমোদিত ফসল দেখুন, প্রস্তাবের উত্তর দিন"),
  r("/admin", "Officer desk", "কর্মকর্তার ডেস্ক", "Check, change, approve or reject farmer choices", "কৃষকের পছন্দ যাচাই, বদল, অনুমোদন বা বাতিল"),
  r("/audit", "Activity log", "কাজের খাতা", "Who did what, when and why", "কে, কী, কখন ও কেন করেছেন"),
];

export const MORE: { en: string; bn: string; items: RouteInfo[] }[] = [
  { en: "Try a role", bn: "ভূমিকা নিন", items: [
    r("/demo-user", "Enter as farmer", "কৃষক হিসেবে ঢুকুন", "One click into the farmer view", "এক ক্লিকে কৃষকের পাতা"),
    r("/demo-admin", "Enter as officer", "কর্মকর্তা হিসেবে ঢুকুন", "One click into the officer desk", "এক ক্লিকে কর্মকর্তার ডেস্ক"),
    r("/demo-buyer", "Enter as buyer", "ক্রেতা হিসেবে ঢুকুন", "One click into the buyer desk", "এক ক্লিকে ক্রেতার ডেস্ক"),
  ] },
  { en: "Trust", bn: "বিশ্বাস ও নিরাপত্তা", items: [
    r("/data", "Your data", "আপনার তথ্য", "What is stored, export and delete", "কী জমা থাকে, নামানো ও মোছা"),
    r("/security", "Safety", "নিরাপত্তা", "Roles, checks, risks and limits", "ভূমিকা, যাচাই, ঝুঁকি ও সীমা"),
    r("/architecture", "How it works", "যেভাবে কাজ করে", "Diagrams of the system and its helpers", "ব্যবস্থা ও সহকারীদের চিত্র"),
  ] },
  { en: "Learn", bn: "আরও জানুন", items: [
    r("/docs", "Guide and research", "নির্দেশিকা ও গবেষণা", "Guides, research, decisions, tests", "নির্দেশিকা, গবেষণা, সিদ্ধান্ত, পরীক্ষা"),
    r("/presentation", "Presentation", "উপস্থাপনা", "The product in ten slides", "দশ স্লাইডে পণ্য"),
    r("/pitchdeck", "Pitch deck", "পিচ ডেক", "Problem, evidence, business, roadmap", "সমস্যা, প্রমাণ, ব্যবসা, পরিকল্পনা"),
    r("/prompt", "Build prompt", "নির্মাণ নির্দেশ", "The full message this was built from", "যে বার্তা থেকে এটি তৈরি"),
  ] },
];
export const ALL: RouteInfo[] = [...MAIN, ...MORE.flatMap((g) => g.items)];
