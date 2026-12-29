"use client";

// FD-02: Patient message inbox.

import { Bot, ShieldCheck } from "lucide-react";
import { Inbox } from "@/components/frontdesk/inbox";
import { PageHeader, StatusPill } from "@/components/kit";

export default function InboxPage() {
  return (
    <div>
      <PageHeader
        title="Message inbox"
        description="Patients write to the hospital on WhatsApp. The AI agent answers routine questions from the approved FAQ; clinical and urgent messages come straight to you."
        className="mb-4"
        actions={
          <>
            <StatusPill tone="brand" icon={Bot} size="md">
              Agent on · replies in English and Kannada
            </StatusPill>
            <StatusPill tone="neutral" icon={ShieldCheck} size="md">
              No medical advice
            </StatusPill>
          </>
        }
      />
      <Inbox />
    </div>
  );
}
