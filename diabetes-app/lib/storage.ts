import type { HbA1cEntry, Reading } from "./types";

const READINGS_KEY = "diabetes:readings:v1";
const HBA1C_KEY = "diabetes:hba1c:v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (isBrowser()) {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (isBrowser()) {
      window.removeEventListener("storage", listener);
    }
  };
}

function notify(): void {
  for (const l of listeners) l();
}

function read<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
  notify();
}

// Cached snapshots — useSyncExternalStore requires referential stability
// across calls when nothing has changed.
let cachedReadings: Reading[] | null = null;
let cachedReadingsRaw = "";
let cachedHbA1c: HbA1cEntry[] | null = null;
let cachedHbA1cRaw = "";
const EMPTY: readonly never[] = [];

export function getReadings(): Reading[] {
  if (!isBrowser()) return EMPTY as unknown as Reading[];
  const raw = window.localStorage.getItem(READINGS_KEY) ?? "";
  if (cachedReadings && raw === cachedReadingsRaw) return cachedReadings;
  cachedReadingsRaw = raw;
  cachedReadings = read<Reading>(READINGS_KEY).sort((a, b) =>
    a.takenAt < b.takenAt ? 1 : -1,
  );
  return cachedReadings;
}

export function addReading(r: Omit<Reading, "id">): Reading {
  const entry: Reading = { ...r, id: crypto.randomUUID() };
  const list = read<Reading>(READINGS_KEY);
  list.push(entry);
  write(READINGS_KEY, list);
  return entry;
}

export function deleteReading(id: string): void {
  write(
    READINGS_KEY,
    read<Reading>(READINGS_KEY).filter((r) => r.id !== id),
  );
}

export function getHbA1cEntries(): HbA1cEntry[] {
  if (!isBrowser()) return EMPTY as unknown as HbA1cEntry[];
  const raw = window.localStorage.getItem(HBA1C_KEY) ?? "";
  if (cachedHbA1c && raw === cachedHbA1cRaw) return cachedHbA1c;
  cachedHbA1cRaw = raw;
  cachedHbA1c = read<HbA1cEntry>(HBA1C_KEY).sort((a, b) =>
    a.takenAt < b.takenAt ? 1 : -1,
  );
  return cachedHbA1c;
}

export function getServerSnapshotEmpty<T>(): T[] {
  return EMPTY as unknown as T[];
}

export function addHbA1c(e: Omit<HbA1cEntry, "id">): HbA1cEntry {
  const entry: HbA1cEntry = { ...e, id: crypto.randomUUID() };
  const list = read<HbA1cEntry>(HBA1C_KEY);
  list.push(entry);
  write(HBA1C_KEY, list);
  return entry;
}

export function deleteHbA1c(id: string): void {
  write(
    HBA1C_KEY,
    read<HbA1cEntry>(HBA1C_KEY).filter((e) => e.id !== id),
  );
}
