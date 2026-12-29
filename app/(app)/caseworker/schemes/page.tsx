"use client";

// CW-02: Scheme eligibility checker.

import { SchemeChecker } from "@/components/caseworker/scheme-checker";
import { PageHeader } from "@/components/kit";

export default function SchemesPage() {
  return (
    <div>
      <PageHeader
        title="Scheme eligibility"
        description="Pick a patient to see whether PM-JAY or the state scheme is likely to apply, which documents are needed and the likely package. The rules come from scheme pages collected by the hospital's crawler, each cited to its page."
      />
      <SchemeChecker />
    </div>
  );
}
