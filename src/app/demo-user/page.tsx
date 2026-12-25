import type { Metadata } from "next";
import { DemoEnter } from "@/components/demo";
export const metadata: Metadata = { title: "Enter as a farmer" };
export default function Page() { return <DemoEnter role="farmer" />; }
