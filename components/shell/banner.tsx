import { FlaskConical } from "lucide-react";

/** FR-02 / NFR-06: thin banner on every page. */
export function PrototypeBanner() {
  return (
    <div role="note" className="flex h-7 shrink-0 items-center justify-center gap-2 bg-brand-strong px-3 text-[11px] font-medium tracking-wide text-white/95 dark:bg-brand-soft dark:text-brand-strong">
      <FlaskConical aria-hidden className="size-3" />
      <span>Prototype · synthetic data · not for clinical use</span>
    </div>
  );
}
