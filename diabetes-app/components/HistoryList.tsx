"use client";

import { classifyGlucose } from "@/lib/glucose";
import { deleteReading } from "@/lib/storage";
import { MEAL_CONTEXT_LABEL, type Reading } from "@/lib/types";
import StatusBadge from "./StatusBadge";

type Props = {
  readings: Reading[];
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${m}/${day} ${hh}:${mm}`;
}

export default function HistoryList({ readings }: Props) {
  if (readings.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-zinc-900 p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200 dark:ring-zinc-800">
        아직 기록이 없습니다.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {readings.map((r) => {
        const status = classifyGlucose(r.valueMgDl, r.context);
        return (
          <li
            key={r.id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-zinc-900 px-4 py-3 ring-1 ring-zinc-200 dark:ring-zinc-800"
          >
            <div className="flex items-baseline gap-3 min-w-0">
              <span className="text-2xl font-semibold tabular-nums">
                {r.valueMgDl}
              </span>
              <span className="text-xs text-zinc-500">mg/dL</span>
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-zinc-500">
                  {MEAL_CONTEXT_LABEL[r.context]} · {formatDateTime(r.takenAt)}
                </span>
                {r.note && (
                  <span className="truncate text-xs text-zinc-400">
                    {r.note}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={status} size="sm" />
              <button
                type="button"
                onClick={() => {
                  if (confirm("이 기록을 삭제할까요?")) {
                    deleteReading(r.id);
                  }
                }}
                className="min-h-9 min-w-9 rounded-lg px-2 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="삭제"
              >
                삭제
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
