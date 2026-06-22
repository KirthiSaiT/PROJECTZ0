"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { api } from "@/lib/api";
import { ScanStatusBadge } from "@/components/scan-status-badge";
import { CheckCircle, Clock, Plus, RefreshCw, Play } from "lucide-react";
import clsx from "clsx";

interface Domain {
  id: string;
  domain_name: string;
  verification_token: string;
  verified_at: string | null;
  created_at: string;
}

interface Scan { id: string; status: string; created_at: string; }

export default function DomainsPage() {
  const { user } = useUser();
  const [domains, setDomains]     = useState<Domain[]>([]);
  const [scans, setScans]         = useState<Record<string, Scan[]>>({});
  const [newDomain, setNewDomain] = useState("");
  const [adding, setAdding]       = useState(false);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [scanning, setScanning]   = useState<string | null>(null);
  const [error, setError]         = useState("");

  const load = async () => {
    if (!user) return;
    const doms: Domain[] = await api.domains.list(user.id);
    setDomains(doms);
    const scanMap: Record<string, Scan[]> = {};
    await Promise.all(
      doms.map(async (d) => {
        scanMap[d.id] = await api.scans.listByDomain(d.id);
      })
    );
    setScans(scanMap);
  };

  useEffect(() => { if (user) load(); }, [user]);

  const handleAdd = async () => {
    if (!user || !newDomain.trim()) return;
    setAdding(true);
    setError("");
    try {
      await api.domains.add(user.id, newDomain.trim());
      setNewDomain("");
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to add domain");
    }
    setAdding(false);
  };

  const handleVerify = async (domainId: string) => {
    setVerifying(domainId);
    try {
      const result = await api.domains.verify(domainId);
      if (result.verified) await load();
      else setError(`DNS record not found yet. Add TXT record:\n${result.dns_record}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Verification failed");
    }
    setVerifying(null);
  };

  const handleScan = async (domainId: string) => {
    setScanning(domainId);
    try {
      await api.scans.trigger(domainId);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to trigger scan");
    }
    setScanning(null);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold mb-1">Domains</h1>
        <p className="text-gray-400 text-sm">Add and verify domains you own. Only verified domains can be scanned.</p>
      </div>

      <div className="flex gap-3">
        <input
          value={newDomain}
          onChange={(e) => setNewDomain(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="example.com"
          className="flex-1 bg-gray-900 border border-gray-700 rounded-md px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={handleAdd}
          disabled={adding || !newDomain.trim()}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          <Plus size={14} />
          {adding ? "Adding..." : "Add Domain"}
        </button>
      </div>

      {error && (
        <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-md px-4 py-3 whitespace-pre-line">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {domains.length === 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center text-gray-500 text-sm">
            No domains added yet. Add a domain above to get started.
          </div>
        )}

        {domains.map((domain) => {
          const domainScans = scans[domain.id] ?? [];
          const latestScan  = domainScans[0];

          return (
            <div key={domain.id} className="bg-gray-900 border border-gray-800 rounded-lg p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{domain.domain_name}</span>
                    {domain.verified_at ? (
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <CheckCircle size={12} /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-yellow-500">
                        <Clock size={12} /> Pending verification
                      </span>
                    )}
                  </div>
                  {latestScan && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">Last scan:</span>
                      <ScanStatusBadge status={latestScan.status} />
                      <span className="text-xs text-gray-500">{new Date(latestScan.created_at).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  {!domain.verified_at && (
                    <button
                      onClick={() => handleVerify(domain.id)}
                      disabled={verifying === domain.id}
                      className="flex items-center gap-1 text-xs border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                    >
                      <RefreshCw size={12} className={clsx(verifying === domain.id && "animate-spin")} />
                      {verifying === domain.id ? "Checking..." : "Verify DNS"}
                    </button>
                  )}
                  {domain.verified_at && (
                    <button
                      onClick={() => handleScan(domain.id)}
                      disabled={scanning === domain.id || latestScan?.status === "running" || latestScan?.status === "queued"}
                      className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-3 py-1.5 rounded-md transition-colors"
                    >
                      <Play size={12} />
                      {scanning === domain.id ? "Queuing..." : "Scan Now"}
                    </button>
                  )}
                </div>
              </div>

              {!domain.verified_at && (
                <div className="mt-4 bg-gray-950 border border-gray-800 rounded-md p-4">
                  <p className="text-xs text-gray-400 mb-2">Add this DNS TXT record to verify ownership:</p>
                  <code className="text-xs text-indigo-300 break-all">
                    _driftwatch.{domain.domain_name} &nbsp;TXT&nbsp; &quot;{domain.verification_token}&quot;
                  </code>
                  <p className="text-xs text-gray-500 mt-2">DNS changes can take up to 48h to propagate. Click &quot;Verify DNS&quot; once added.</p>
                </div>
              )}

              {domainScans.length > 0 && (
                <div className="mt-4 border-t border-gray-800 pt-4 space-y-2">
                  {domainScans.slice(0, 3).map((scan) => (
                    <a
                      key={scan.id}
                      href={`/scans/${scan.id}`}
                      className="flex items-center justify-between text-xs text-gray-400 hover:text-white transition-colors"
                    >
                      <span>{new Date(scan.created_at).toLocaleString()}</span>
                      <ScanStatusBadge status={scan.status} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
