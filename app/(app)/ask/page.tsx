"use client";

// FR-03: Ask Vaidya, full page.

import { AskVaidya } from "@/components/ai/ask-vaidya";
import { PageHeader } from "@/components/kit";

export default function AskPage() {
  return (
    <div className="flex h-[calc(100dvh-9.5rem)] min-h-[32rem] flex-col">
      <PageHeader title="Ask Vaidya" description="Plain-language answers from the hospital's own documents. Every answer cites the document, section and page it came from." className="mb-4" />
      <AskVaidya variant="page" />
    </div>
  );
}
