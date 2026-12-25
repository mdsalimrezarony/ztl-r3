import type { Metadata } from "next";
import { DemoEnter } from "@/components/demo";
export const metadata: Metadata = { title: "Enter as a buyer" };
export default function Page() { return <DemoEnter role="buyer" />; }
