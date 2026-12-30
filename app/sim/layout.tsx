import type { Metadata } from "next";
import { CitationViewer } from "@/components/ai/doc-viewer";
import { SimHeader } from "@/components/sim/chrome";
import { PrototypeBanner } from "@/components/shell/banner";

// SIM-01: the simulation has its own light frame (no workspace sidebar), so a learner sees one thing at a time.
export const metadata: Metadata = { title: "Simulation" };

export default function SimLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <PrototypeBanner />
      <SimHeader />
      <main className="flex-1">{children}</main>
      <CitationViewer />
      <footer className="border-t border-border bg-card py-4 text-center text-xs text-muted-foreground">
        Vaidya by LiquidMind AI · All patients, staff and documents are synthetic
      </footer>
    </div>
  );
}
