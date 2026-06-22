import clsx from "clsx";

const styles: Record<string, string> = {
  queued:  "bg-gray-800 text-gray-400",
  running: "bg-blue-950 text-blue-400 animate-pulse",
  done:    "bg-green-950 text-green-400",
  failed:  "bg-red-950 text-red-400",
};

export function ScanStatusBadge({ status }: { status: string }) {
  return (
    <span className={clsx("text-xs font-medium px-2 py-0.5 rounded-full capitalize", styles[status] ?? styles.queued)}>
      {status}
    </span>
  );
}
