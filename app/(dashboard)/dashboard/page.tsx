"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { api } from "@/lib/api";
import { ScanStatusBadge } from "@/components/scan-status-badge";
import { SeverityBadge } from "@/components/severity-badge";

interface Domain { id: string; domain_name: string; verified_at: string | null; }
interface Scan   { id: string; domain_id: string; status: string; created_at: string; }

export default function DashboardPage() {
  const { user } = useUser();
  const [domains, setDomains]         = useState<Domain[]>([]);
  const [recentScans, setRecentScans] = useState<Scan[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const doms: Domain[] = await api.domains.list(user.id);
        setDomains(doms);
        const scanLists = await Promise.all(doms.map((d) => api.scans.listByDomain(d.id)));
        const all: Scan[] = scanLists.flat().sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setRecentScans(all.slice(0, 10));
      } catch (_) {}
      setLoading(false);
    })();
  }, [user]);

  if (loading) return <div className="text-gray-500 text-sm">Loading...</div>;

  const verified   = domains.filter((d) => d.verified_at).length;
  const unverified = domains.length - verified;

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold mb-1">Overview</h1>
        <p className="text-gray-400 text-sm">Your monitored attack surface at a glance.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Domains", value: domains.length },
          { label: "Verified", value: verified },
          { label: "Pending verification", value: unverified },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-lg p-5">
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-gray-400 text-sm mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent Scans</h2>
          <Link href="/domains" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">Manage domains →</Link>
        </div>

        {recentScans.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
            <p className="text-gray-500 text-sm">No scans yet.</p>
            <Link href="/domains" className="mt-3 inline-block text-indigo-400 hover:text-indigo-300 text-sm transition-colors">Add a domain to get started →</Link>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-800">
            {recentScans.map((scan) => {
              const domain = domains.find((d) => d.id === scan.domain_id);
              return (
                <Link key={scan.id} href={`/scans/${scan.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-800 transition-colors">
                  <div>
                    <div className="text-sm font-medium">{domain?.domain_name ?? "—"}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{new Date(scan.created_at).toLocaleString()}</div>
                  </div>
                  <ScanStatusBadge status={scan.status} />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
