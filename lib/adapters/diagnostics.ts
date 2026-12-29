// Diagnostics adapter: lab samples, critical values, ECG requests, scan bookings and the radiology worklist.
// Mock now; in the pilot this reads the LIS, the ECG cart and the RIS / PACS through the Data service.

import { criticalCases, draws, ecgRequests, RECOLLECT_REASONS, recollections, samples, scanBookings, studies, TUBES } from "@/data/diagnostics";
import { latency } from "./stream";

export type { ChainStep, CriticalCase, Draw, EcgRequest, PrepItem, Recollection, Sample, SampleStatus, ScanBooking, Study, TubeId } from "@/data/diagnostics";
export { SAMPLE_STEPS } from "@/data/diagnostics";

export const dxApi = {
  tubes: async () => TUBES,
  draws: async () => draws,
  samples: async () => {
    await latency(80, 160);
    return samples;
  },
  criticals: async () => criticalCases,
  recollections: async () => recollections,
  recollectReasons: async () => [...RECOLLECT_REASONS],
  ecgRequests: async () => {
    await latency(80, 160);
    return ecgRequests;
  },
  scanBookings: async () => {
    await latency(80, 160);
    return scanBookings;
  },
  studies: async () => studies,
};
