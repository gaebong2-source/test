"use client";

import { useState } from "react";
import { classifyGlucose } from "@/lib/glucose";
import { addReading } from "@/lib/storage";
import { MEAL_CONTEXT_LABEL, type MealContext } from "@/lib/types";
import StatusBadge from "./StatusBadge";

const CONTEXTS: MealContext[] = ["fasting", "post1h", "post2h", "random"];

export default function GlucoseInput() {
  const [value, setValue] = useState("");
  const [context, setContext] = useState<MealContext>("fasting");
  const [note, setNote] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const numeric = Number(value);
  const isValid = Number.isFinite(numeric) && numeric > 0 && numeric < 1000;
  const previewStatus = isValid ? classifyGlucose(numeric, context) : null;

  function handleSave() {
    if (!isValid) return;
    addReading({
      valueMgDl: numeric,
      context,
      takenAt: new Date().toISOString(),
      note: note.trim() || undefined,
    });
    setValue("");
    setNote("");
    setSavedAt(Date.now());
    setTimeout(() => setSavedAt(null), 2500);
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-white dark:bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="glucose-value"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          혈당 수치 (mg/dL)
        </label>
        <div className="flex items-end gap-3">
          <input
            id="glucose-value"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min={1}
            max={999}
            placeholder="120"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-3xl font-semibold tabular-nums focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
          <span className="pb-3 text-sm text-zinc-500">mg/dL</span>
        </div>
        {previewStatus && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-zinc-500">예상 판정</span>
            <StatusBadge status={previewStatus} size="sm" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          측정 시점
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CONTEXTS.map((c) => {
            const active = context === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setContext(c)}
                className={`min-h-11 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-sky-500 text-white shadow"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                }`}
              >
                {MEAL_CONTEXT_LABEL[c]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="glucose-note"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          메모 (선택)
        </label>
        <input
          id="glucose-note"
          type="text"
          maxLength={80}
          placeholder="예: 운동 후, 간식 섭취"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
        />
      </div>

      <button
        type="button"
        disabled={!isValid}
        onClick={handleSave}
        className="min-h-12 rounded-xl bg-sky-500 px-5 py-3 text-base font-semibold text-white shadow-sm transition disabled:bg-zinc-300 dark:disabled:bg-zinc-700 disabled:text-zinc-500 hover:bg-sky-600 active:scale-[0.99]"
      >
        저장
      </button>

      {savedAt && (
        <p className="text-center text-sm text-emerald-600 dark:text-emerald-400">
          저장되었습니다.
        </p>
      )}
    </div>
  );
}
