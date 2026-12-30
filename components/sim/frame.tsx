"use client";

// The one frame for the whole app: persona portals, chapters, One source and the Game layer all
// sit under the same header, with toasts and celebrations from the game engine.

import { CitationViewer } from "@/components/ai/doc-viewer";
import { PrototypeBanner } from "@/components/shell/banner";
import { Celebrations } from "@/components/shell/celebrations";
import { Toaster } from "@/components/shell/toasts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SimHeader } from "./chrome";

export function SimFrame({ children, contained }: { children: React.ReactNode; contained?: boolean }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-surface">
        <PrototypeBanner />
        <SimHeader />
        <main id="main" className="flex-1">
          {contained ? <div className="mx-auto w-full max-w-6xl px-5 py-7">{children}</div> : children}
        </main>
        <CitationViewer />
        <Toaster />
        <Celebrations />
        <footer className="border-t border-border bg-card py-4 text-center text-xs text-muted-foreground">Vaidya by LiquidMind AI · All patients, staff and documents are synthetic</footer>
      </div>
    </TooltipProvider>
  );
}
