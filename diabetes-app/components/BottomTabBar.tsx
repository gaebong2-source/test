"use client";

export type TabKey = "measure" | "history" | "hba1c";

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "measure", label: "측정", icon: "✚" },
  { key: "history", label: "이력", icon: "≡" },
  { key: "hba1c", label: "HbA1c", icon: "％" },
];

type Props = {
  active: TabKey;
  onChange: (key: TabKey) => void;
};

export default function BottomTabBar({ active, onChange }: Props) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map((t) => {
          const isActive = active === t.key;
          return (
            <li key={t.key} className="flex-1">
              <button
                type="button"
                onClick={() => onChange(t.key)}
                className={`flex w-full flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
                  isActive
                    ? "text-sky-600 dark:text-sky-400"
                    : "text-zinc-500"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="text-lg leading-none">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
