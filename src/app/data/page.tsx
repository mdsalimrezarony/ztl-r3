import type { Metadata } from "next";
import { DataPage } from "@/components/pages/data";
export const metadata: Metadata = { title: "Your data" };
export default function Page() { return <DataPage />; }
