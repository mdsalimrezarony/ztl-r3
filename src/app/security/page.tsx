import type { Metadata } from "next";
import { SecurityPage } from "@/components/pages/security";
export const metadata: Metadata = { title: "Safety and limits" };
export default function Page() { return <SecurityPage />; }
