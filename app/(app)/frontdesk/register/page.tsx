"use client";

// FD-04: Registration by document scan.

import { Register } from "@/components/frontdesk/register";
import { PageHeader } from "@/components/kit";

export default function RegisterPage() {
  return (
    <div>
      <PageHeader title="Register by document scan" description="No typing from paper. Scan the patient's documents, check what was read, and create the record. A likely duplicate is flagged before it is created." />
      <Register />
    </div>
  );
}
