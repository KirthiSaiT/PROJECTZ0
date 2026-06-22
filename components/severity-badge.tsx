import clsx from "clsx";

const styles: Record<string, string> = {
  critical: "bg-red-950 text-red-400 border border-red-800",
  high:     "bg-orange-950 text-orange-400 border border-orange-800",
  medium:   "bg-yellow-950 text-yellow-400 border border-yellow-800",
  low:      "bg-gray-800 text-gray-400 border border-gray-700",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={clsx("text-xs font-medium px-2 py-0.5 rounded-full uppercase tracking-wide", styles[severity] ?? styles.low)}>
      {severity}
    </span>
  );
}
