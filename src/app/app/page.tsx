import type { Metadata } from "next";
import { Stub } from "@/components/stub";
export const metadata: Metadata = { title: "My farm" };
export default function Page() { return <Stub en="My farm" bn="আমার খামার" pen="Here a farmer describes a need in English or Bangla and compares ranked choices." pbn="এখানে কৃষক ইংরেজি বা বাংলায় প্রয়োজন লেখেন এবং সাজানো পথগুলো তুলনা করেন।" />; }
