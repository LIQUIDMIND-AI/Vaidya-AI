"use client";

// NUR-02: Voice charting for one patient.

import { use } from "react";
import { Chart } from "@/components/nurse/chart";

export default function NurseChartPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <Chart patientId={id} />;
}
