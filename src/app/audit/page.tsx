import type { Metadata } from "next";
import { Stub } from "@/components/stub";
export const metadata: Metadata = { title: "Activity log" };
export default function Page() { return <Stub en="Activity log" bn="কাজের খাতা" pen="Each action records who did it, what changed, when and why." pbn="প্রতিটি কাজে কে, কী, কখন ও কেন তা লেখা থাকে।" />; }
