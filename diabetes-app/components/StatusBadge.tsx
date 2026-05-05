import { STATUS_COLOR, STATUS_LABEL } from "@/lib/glucose";
import type { GlucoseStatus } from "@/lib/types";

type Props = {
  status: GlucoseStatus;
  size?: "sm" | "md";
};

export default function StatusBadge({ status, size = "md" }: Props) {
  const c = STATUS_COLOR[status];
  const sizeCls =
    size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";
  return (
    <span
      className={`inline-flex items-center rounded-full ring-1 font-medium ${c.bg} ${c.text} ${c.ring} ${sizeCls}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
