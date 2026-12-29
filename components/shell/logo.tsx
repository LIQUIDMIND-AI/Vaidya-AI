import { cn } from "@/lib/utils";

/** Vaidya mark: a leaf that doubles as a pulse line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-brand" />
      <path d="M16 6.5c5.2 2.6 8 6.4 8 10.6 0 4.5-3.6 8.2-8 8.4-4.4-.2-8-3.9-8-8.4 0-4.2 2.8-8 8-10.6Z" fill="white" opacity=".16" />
      <path d="M7.5 17.5h4.2l2-4.6 3.3 8.4 2.2-5 1.1 1.2h4.2" fill="none" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-tight text-foreground">Vaidya</span>
        {sub && <span className="mt-1 text-[10px] font-medium tracking-wide text-muted-foreground">by LiquidMind AI</span>}
      </span>
    </span>
  );
}
