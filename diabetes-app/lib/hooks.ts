"use client";

import { useSyncExternalStore } from "react";
import {
  getHbA1cEntries,
  getReadings,
  getServerSnapshotEmpty,
  subscribe,
} from "./storage";
import type { HbA1cEntry, Reading } from "./types";

export function useReadings(): Reading[] {
  return useSyncExternalStore(
    subscribe,
    getReadings,
    getServerSnapshotEmpty<Reading>,
  );
}

export function useHbA1cEntries(): HbA1cEntry[] {
  return useSyncExternalStore(
    subscribe,
    getHbA1cEntries,
    getServerSnapshotEmpty<HbA1cEntry>,
  );
}
