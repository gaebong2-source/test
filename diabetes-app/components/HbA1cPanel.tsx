"use client";

import { useState } from "react";
import {
  HBA1C_STAGE_LABEL,
  classifyHbA1c,
  hba1cToEAG,
} from "@/lib/glucose";
import { addHbA1c, deleteHbA1c } from "@/lib/storage";
import { useHbA1cEntries } from "@/lib/hooks";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}/${(d.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${d.getDate().toString().padStart(2, "0")}`;
}

const STAGE_COLOR: Record<
  ReturnType<typeof classifyHbA1c>,
  { text: string; bg: string }
> = {
  normal: {
    text: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-900/30",
  },
  prediabetes: {
    text: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-900/30",
  },
  diabetes: {
    text: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-900/30",
  },
};

export default function HbA1cPanel() {
  const [percent, setPercent] = useState("");
  const entries = useHbA1cEntries();

  const numeric = Number(percent);
  const isValid = Number.isFinite(numeric) && numeric > 0 && numeric < 20;
  const eAG = isValid ? Math.round(hba1cToEAG(numeric)) : null;
  const stage = isValid ? classifyHbA1c(numeric) : null;

  function handleSave() {
    if (!isValid) return;
    addHbA1c({ percent: numeric, takenAt: new Date().toISOString() });
    setPercent("");
  }

  function handleDelete(id: string) {
    if (!confirm("이 기록을 삭제할까요?")) return;
    deleteHbA1c(id);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800">
        <label
          htmlFor="hba1c"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          HbA1c (당화혈색소, %)
        </label>
        <div className="flex items-end gap-3">
          <input
            id="hba1c"
            type="number"
            inputMode="decimal"
            step="0.1"
            min={3}
            max={15}
            placeholder="6.5"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-3xl font-semibold tabular-nums focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
          <span className="pb-3 text-sm text-zinc-500">%</span>
        </div>

        {isValid && stage && eAG !== null && (
          <div
            className={`rounded-xl px-4 py-3 text-sm ${STAGE_COLOR[stage].bg}`}
          >
            <div className={`font-semibold ${STAGE_COLOR[stage].text}`}>
              {HBA1C_STAGE_LABEL[stage]}
            </div>
            <div className="mt-1 text-zinc-700 dark:text-zinc-300">
              평균 혈당(eAG) 추정:{" "}
              <span className="font-semibold tabular-nums">{eAG}</span> mg/dL
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              기준: 정상 &lt;5.7% / 당뇨 전단계 5.7–6.4% / 당뇨 ≥6.5%
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!isValid}
          onClick={handleSave}
          className="min-h-12 rounded-xl bg-sky-500 px-5 py-3 text-base font-semibold text-white shadow-sm transition disabled:bg-zinc-300 dark:disabled:bg-zinc-700 disabled:text-zinc-500 hover:bg-sky-600 active:scale-[0.99]"
        >
          기록 저장
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="px-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          과거 기록
        </h3>
        {entries.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200 dark:ring-zinc-800">
            아직 기록이 없습니다.
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {entries.map((e) => {
              const s = classifyHbA1c(e.percent);
              return (
                <li
                  key={e.id}
                  className="flex items-center justify-between rounded-2xl bg-white dark:bg-zinc-900 px-4 py-3 ring-1 ring-zinc-200 dark:ring-zinc-800"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tabular-nums">
                      {e.percent.toFixed(1)}
                    </span>
                    <span className="text-xs text-zinc-500">%</span>
                    <span
                      className={`ml-2 text-xs font-medium ${STAGE_COLOR[s].text}`}
                    >
                      {HBA1C_STAGE_LABEL[s]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500">
                      {formatDate(e.takenAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(e.id)}
                      className="min-h-9 rounded-lg px-2 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      삭제
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
