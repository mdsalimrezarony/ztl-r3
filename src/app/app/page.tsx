import type { Metadata } from "next";
import { FarmApp } from "@/components/farm";
export const metadata: Metadata = { title: "My farm" };
export default function Page() { return <FarmApp />; }
