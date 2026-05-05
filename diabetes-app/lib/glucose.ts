import type { GlucoseStatus, MealContext } from "./types";

type Thresholds = { warningFrom: number; dangerFrom: number };

const THRESHOLDS: Record<MealContext, Thresholds> = {
  fasting: { warningFrom: 100, dangerFrom: 126 },
  post1h: { warningFrom: 180, dangerFrom: 200 },
  post2h: { warningFrom: 140, dangerFrom: 200 },
  random: { warningFrom: 140, dangerFrom: 200 },
};

export function classifyGlucose(
  valueMgDl: number,
  context: MealContext,
): GlucoseStatus {
  const t = THRESHOLDS[context];
  if (valueMgDl >= t.dangerFrom) return "danger";
  if (valueMgDl >= t.warningFrom) return "warning";
  return "normal";
}

export const STATUS_LABEL: Record<GlucoseStatus, string> = {
  normal: "정상",
  warning: "주의",
  danger: "위험",
};

export const STATUS_COLOR: Record<
  GlucoseStatus,
  { bg: string; text: string; ring: string }
> = {
  normal: {
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    text: "text-emerald-700 dark:text-emerald-300",
    ring: "ring-emerald-300 dark:ring-emerald-700",
  },
  warning: {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-700 dark:text-amber-300",
    ring: "ring-amber-300 dark:ring-amber-700",
  },
  danger: {
    bg: "bg-rose-100 dark:bg-rose-900/40",
    text: "text-rose-700 dark:text-rose-300",
    ring: "ring-rose-300 dark:ring-rose-700",
  },
};

// NGSP standard formula
export function hba1cToEAG(percent: number): number {
  return 28.7 * percent - 46.7;
}

export type HbA1cStage = "normal" | "prediabetes" | "diabetes";

export function classifyHbA1c(percent: number): HbA1cStage {
  if (percent >= 6.5) return "diabetes";
  if (percent >= 5.7) return "prediabetes";
  return "normal";
}

export const HBA1C_STAGE_LABEL: Record<HbA1cStage, string> = {
  normal: "정상",
  prediabetes: "당뇨 전단계",
  diabetes: "당뇨 의심",
};
