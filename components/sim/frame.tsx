"use client";

// The one frame for the whole app: persona portals, chapters, One source and the Game layer all
// sit beside the same sidebar, with toasts and celebrations from the game engine.

import { CitationViewer } from "@/components/ai/doc-viewer";
import { PrototypeBanner } from "@/components/shell/banner";
import { Celebrations } from "@/components/shell/celebrations";
import { Toaster } from "@/components/shell/toasts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SimMobileBar, SimSidebar } from "./chrome";

export function SimFrame({ children, contained }: { children: React.ReactNode; contained?: boolean }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-surface">
        <div className="flex flex-1">
          <SimSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <PrototypeBanner />
            <SimMobileBar />
            <main id="main" className="flex-1">
              {contained ? <div className="mx-auto w-full max-w-6xl px-5 py-7 lg:px-8">{children}</div> : children}
            </main>
            <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">Vaidya by LiquidMind AI · All patients, staff and documents are synthetic</footer>
          </div>
        </div>
        <CitationViewer />
        <Toaster />
        <Celebrations />
      </div>
    </TooltipProvider>
  );
}
