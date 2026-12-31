"use client";

// FR-11: flag an AI error or report a wrong answer. The reviewer must pick a reason.

import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FLAG_REASONS } from "@/data/game-rules";
import { useDemo } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export function FlagDialog({
  open,
  onOpenChange,
  targetId,
  title,
  sources = [],
  action = "flagError",
  heading = "Flag an AI error",
  reasons = FLAG_REASONS,
  onFlagged,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  targetId: string;
  title: string;
  sources?: string[];
  action?: "flagError" | "reportAnswer";
  heading?: string;
  reasons?: string[];
  onFlagged?: (reason: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const submit = () => {
    if (!reason) return;
    useDemo.getState().addAudit({ action: "flagged", targetId, target: title, sources, note: `${reason}${note ? `: ${note}` : ""}` });
    useGame.getState().award(action, action === "flagError" ? `Flagged an AI error (${reason.toLowerCase()})` : `Reported a wrong answer (${reason.toLowerCase()})`, { refId: targetId, once: true });
    onFlagged?.(reason);
    onOpenChange(false);
    setReason(null);
    setNote("");
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>Catching a mistake earns more than approving. Pick what is wrong so the hospital's AI owner can fix it.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Reason" className="grid grid-cols-2 gap-2">
          {reasons.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cn("rounded-lg border px-3 py-2 text-left text-[13px] transition-colors", reason === r ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-border hover:bg-muted")}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for the reviewer" aria-label="Optional note" rows={2} className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/20" />
        <DialogFooter>
          <Button variant="ghost" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" onClick={submit} disabled={!reason} data-testid="flag-submit">
            <Flag /> Submit flag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
