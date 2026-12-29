// FLOW-01 to FLOW-05: adapter for the Operations command centre. In the pilot these calls go
// to the bed-management and OT systems; here they return seed data built once per session.

import {
  DRILL_SCENARIOS,
  FLOW_BASELINE,
  HOUSEKEEPING_LEAGUE,
  SEED_HOLDS,
  UNITS,
  WARD_LEAGUE,
  WEEKLY_FLOW_SCORE,
  buildBeds,
  buildErQueue,
  buildForecast,
  buildNudges,
  buildOtList,
  type Bed,
  type ErPatient,
  type FlowOtCase,
  type Unit,
} from "@/data/operations";

export interface FlowBoard {
  units: Unit[];
  beds: Bed[];
  seedHolds: Record<string, string>;
}

let board: FlowBoard | null = null;
let er: ErPatient[] | null = null;
let ot: FlowOtCase[] | null = null;
let forecast: ReturnType<typeof buildForecast> | null = null;
let nudges: ReturnType<typeof buildNudges> | null = null;

export const opsApi = {
  /** The 200-bed floor plan as the bed system reports it (before today's shared overrides). */
  board: async (): Promise<FlowBoard> => (board ??= { units: UNITS, beds: buildBeds(), seedHolds: SEED_HOLDS }),
  erQueue: async (): Promise<ErPatient[]> => (er ??= buildErQueue()),
  otList: async (): Promise<FlowOtCase[]> => (ot ??= buildOtList()),
  forecast: async () => (forecast ??= buildForecast()),
  nudges: async () => (nudges ??= buildNudges()),
  league: async () => ({ wards: WARD_LEAGUE, housekeeping: HOUSEKEEPING_LEAGUE, weekly: WEEKLY_FLOW_SCORE }),
  baseline: async () => FLOW_BASELINE,
  drillScenarios: async () => DRILL_SCENARIOS,
};
