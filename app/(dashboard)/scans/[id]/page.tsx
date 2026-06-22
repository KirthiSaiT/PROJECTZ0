"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { ScanStatusBadge } from "@/components/scan-status-badge";
import { SeverityBadge } from "@/components/severity-badge";
import { RefreshCw } from "lucide-react";

interface Scan {
  id: string;
  domain_id: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

interface Finding {
  id: string;
  module: string;
  severity: string;
  title: string;
  detail: string;
  evidence: string;
  matched_preview: string;
  is_new: boolean;
}

const MODULE_LABELS: Record<string, string> = {
  secrets:    "Secrets",
  shadow_api: "Shadow APIs",
  cve:        "CVEs",
};

export default function ScanPage() {
  const { id } = useParams<{ id: string }>();
  const [scan, setScan]         = useState<Scan | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [filter, setFilter]     = useState<string>("all");
  const [newOnly, setNewOnly]   = useState(false);
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    try {
      const [s, f] = await Promise.all([api.scans.get(id), api.findings.getByScan(id)]);
      setScan(s);
      setFindings(f);
    } catch (_) {}
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
    const interval = setInterval(() => {
      if (scan?.status === "running" || scan?.status === "queued") load();
    }, 5000);
    return () => clearInterval(interval);
  }, [load, scan?.status]);

  if (loading) return <div className="text-gray-500 text-sm">Loading scan...</div>;
  if (!scan)   return <div className="text-red-400 text-sm">Scan not found.</div>;

  const visible = findings
    .filter((f) => filter === "all" || f.module === filter)
    .filter((f) => !newOnly || f.is_new);

  const newCount = findings.filter((f) => f.is_new).length;
  const modules  = [...new Set(findings.map((f) => f.module))];

  const byModule: Record<string, Finding[]> = {};
  for (const f of visible) {
    if (!byModule[f.module]) byModule[f.module] = [];
    byModule[f.module].push(f);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold">Scan Results</h1>
            <ScanStatusBadge status={scan.status} />
          </div>
          <p className="text-gray-400 text-sm">
            {scan.started_at ? `Started ${new Date(scan.started_at).toLocaleString()}` : `Queued ${new Date(scan.created_at).toLocaleString()}`}
            {scan.completed_at && ` · Completed ${new Date(scan.completed_at).toLocaleString()}`}
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-md transition-colors">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total findings", value: findings.length },
          { label: "New findings",   value: newCount },
          ...["high", "critical"].map((sev) => ({
            label: `${sev.charAt(0).toUpperCase() + sev.slice(1)} severity`,
            value: findings.filter((f) => f.severity === sev).length,
          })),
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-gray-400 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {(scan.status === "running" || scan.status === "queued") && (
        <div className="bg-blue-950 border border-blue-800 text-blue-300 text-sm rounded-md px-4 py-3">
          Scan is {scan.status} — results will appear automatically when complete.
        </div>
      )}

      {findings.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`text-xs px-3 py-1.5 rounded-md transition-colors ${filter === "all" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"}`}
          >
            All ({findings.length})
          </button>
          {modules.map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className={`text-xs px-3 py-1.5 rounded-md transition-colors ${filter === m ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"}`}
            >
              {MODULE_LABELS[m] ?? m} ({findings.filter((f) => f.module === m).length})
            </button>
          ))}
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={newOnly}
              onChange={(e) => setNewOnly(e.target.checked)}
              className="rounded"
            />
            New only ({newCount})
          </label>
        </div>
      )}

      {visible.length === 0 && scan.status === "done" && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center text-gray-500 text-sm">
          No findings match the current filter.
        </div>
      )}

      {Object.entries(byModule).map(([module, items]) => (
        <div key={module}>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
            {MODULE_LABELS[module] ?? module}
          </h2>
          <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-800">
            {items.map((f) => (
              <div key={f.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <SeverityBadge severity={f.severity} />
                      {f.is_new && (
                        <span className="text-xs bg-indigo-950 text-indigo-400 border border-indigo-800 px-2 py-0.5 rounded-full">NEW</span>
                      )}
                      <span className="font-medium text-sm">{f.title}</span>
                    </div>
                    {f.detail && <p className="text-gray-400 text-xs mt-1">{f.detail}</p>}
                    {f.evidence && (
                      <p className="text-gray-500 text-xs mt-1 font-mono break-all">{f.evidence}</p>
                    )}
                  </div>
                  {f.matched_preview && (
                    <code className="text-xs text-indigo-300 bg-gray-950 border border-gray-800 px-2 py-1 rounded shrink-0">{f.matched_preview}</code>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
