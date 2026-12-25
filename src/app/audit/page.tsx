import type { Metadata } from "next";
import { AuditLog } from "@/components/desk/audit";
export const metadata: Metadata = { title: "Activity log" };
export default function Page() { return <AuditLog />; }
