"use client";

import { useMemo } from "react";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { Reading } from "@/lib/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

type Props = {
  readings: Reading[];
  days: 7 | 30;
};

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

export default function TrendChart({ readings, days }: Props) {
  const { labels, values } = useMemo(() => {
    const today = startOfDay(new Date());
    const labels: string[] = [];
    const buckets: number[][] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      labels.push(
        days === 7
          ? `${d.getMonth() + 1}/${d.getDate()}`
          : `${d.getDate()}`,
      );
      buckets.push([]);
    }
    const cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() - (days - 1));
    for (const r of readings) {
      const t = startOfDay(new Date(r.takenAt));
      if (t < cutoff) continue;
      const idx = Math.round(
        (t.getTime() - cutoff.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (idx >= 0 && idx < days) buckets[idx].push(r.valueMgDl);
    }
    const values = buckets.map((b) =>
      b.length === 0 ? null : Math.round(b.reduce((s, v) => s + v, 0) / b.length),
    );
    return { labels, values };
  }, [readings, days]);

  const hasAny = values.some((v) => v !== null);

  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 p-4 ring-1 ring-zinc-200 dark:ring-zinc-800">
      <div className="h-56">
        {hasAny ? (
          <Line
            data={{
              labels,
              datasets: [
                {
                  label: "일평균 (mg/dL)",
                  data: values,
                  borderColor: "rgb(14, 165, 233)",
                  backgroundColor: "rgba(14, 165, 233, 0.15)",
                  fill: true,
                  tension: 0.3,
                  spanGaps: true,
                  pointRadius: 3,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: false, suggestedMin: 60, suggestedMax: 220 },
                x: {
                  ticks: {
                    autoSkip: true,
                    maxTicksLimit: days === 30 ? 10 : 7,
                  },
                },
              },
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            기간 내 데이터가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
