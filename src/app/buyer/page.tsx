import type { Metadata } from "next";
import { BuyerDesk } from "@/components/desk/buyer";
export const metadata: Metadata = { title: "Buyer desk" };
export default function Page() { return <BuyerDesk />; }
