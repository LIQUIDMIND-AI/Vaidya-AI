"use client";

// FLOW-01: the live bed list (census + shared overrides) for views that only read it.

import { useMemo } from "react";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { useDemo } from "@/lib/store/demo";
import { applyLive, type PlacedPatient } from "./logic";

const NONE = {};

export function useLiveBeds() {
  const board = useQuery("ops:board", () => opsApi.board());
  const kv = useDemo((s) => s.kv);
  return useMemo(() => (board ? applyLive(board.beds, kv, (kv["ops:placed"] as Record<string, PlacedPatient> | undefined) ?? NONE, NONE, (kv["ops:since"] as Record<string, string> | undefined) ?? NONE) : []), [board, kv]);
}
