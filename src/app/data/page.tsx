import type { Metadata } from "next";
import { Stub } from "@/components/stub";
export const metadata: Metadata = { title: "Your data" };
export default function Page() { return <Stub en="Your data" bn="আপনার তথ্য" pen="Everything you type stays in this browser." pbn="আপনি যা লেখেন তা এই ব্রাউজারেই থাকে।" />; }
