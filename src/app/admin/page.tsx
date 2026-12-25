import type { Metadata } from "next";
import { AdminDesk } from "@/components/desk/admin";
export const metadata: Metadata = { title: "Officer desk" };
export default function Page() { return <AdminDesk />; }
