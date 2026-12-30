import type { Metadata } from "next";
import { SimFrame } from "@/components/sim/frame";

// SIM-01: the simulation frame. One light header for every screen, so a learner sees one thing at a time.
export const metadata: Metadata = { title: "Vaidya" };

export default function SimLayout({ children }: { children: React.ReactNode }) {
  return <SimFrame>{children}</SimFrame>;
}
