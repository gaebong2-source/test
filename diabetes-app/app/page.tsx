"use client";

import { useState } from "react";
import GlucoseInput from "@/components/GlucoseInput";
import HistoryList from "@/components/HistoryList";
import TrendChart from "@/components/TrendChart";
import HbA1cPanel from "@/components/HbA1cPanel";
import BottomTabBar, { type TabKey } from "@/components/BottomTabBar";
import StatusBadge from "@/components/StatusBadge";
import { classifyGlucose } from "@/lib/glucose";
import { useReadings } from "@/lib/hooks";
import { MEAL_CONTEXT_LABEL } from "@/lib/types";

export default function Home() {
  const [tab, setTab] = useState<TabKey>("measure");
  const [days, setDays] = useState<7 | 30>(7);
  const readings = useReadings();

  const latest = readings[0];
  const latestStatus = latest
    ? classifyGlucose(latest.valueMgDl, latest.context)
    : null;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-zinc-50 dark:bg-zinc-950 pb-24">
      <header
        className="px-5 pt-6 pb-3"
        style={{ paddingTop: "max(1.5rem, env(safe-area-inset-top))" }}
      >
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          당뇨 측정 일지
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          매일의 혈당과 HbA1c를 간편하게 기록하세요.
        </p>

        {latest && latestStatus && (
          <div className="mt-4 rounded-2xl bg-white dark:bg-zinc-900 p-4 ring-1 ring-zinc-200 dark:ring-zinc-800">
            <div className="text-xs text-zinc-500">가장 최근 측정</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tabular-nums">
                {latest.valueMgDl}
              </span>
              <span className="text-sm text-zinc-500">mg/dL</span>
              <StatusBadge status={latestStatus} size="sm" />
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              {MEAL_CONTEXT_LABEL[latest.context]} ·{" "}
              {new Date(latest.takenAt).toLocaleString("ko-KR")}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 px-5 pt-2">
        {tab === "measure" && <GlucoseInput />}

        {tab === "history" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                추세
              </h2>
              <div className="inline-flex rounded-lg bg-zinc-200 dark:bg-zinc-800 p-0.5 text-xs">
                {([7, 30] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`rounded-md px-3 py-1 font-medium ${
                      days === d
                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {d}일
                  </button>
                ))}
              </div>
            </div>
            <TrendChart readings={readings} days={days} />
            <h2 className="mt-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              기록 ({readings.length})
            </h2>
            <HistoryList readings={readings} />
          </div>
        )}

        {tab === "hba1c" && <HbA1cPanel />}

        <p className="mx-1 mt-6 text-[11px] leading-relaxed text-zinc-400">
          ※ 본 앱은 참고용이며 의학적 진단을 대체하지 않습니다. 이상 수치가
          반복되면 의료진과 상담하세요.
        </p>
      </main>

      <BottomTabBar active={tab} onChange={setTab} />
    </div>
  );
}
