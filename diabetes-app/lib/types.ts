export type MealContext = "fasting" | "post1h" | "post2h" | "random";

export const MEAL_CONTEXT_LABEL: Record<MealContext, string> = {
  fasting: "공복",
  post1h: "식후 1시간",
  post2h: "식후 2시간",
  random: "임의",
};

export type GlucoseStatus = "normal" | "warning" | "danger";

export type Reading = {
  id: string;
  valueMgDl: number;
  context: MealContext;
  takenAt: string;
  note?: string;
};

export type HbA1cEntry = {
  id: string;
  percent: number;
  takenAt: string;
};
