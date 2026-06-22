const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "API error");
  }
  return res.json();
}

export const api = {
  domains: {
    list: (userId: string) => apiFetch(`/api/domains/user/${userId}`),
    add: (userId: string, domainName: string) =>
      apiFetch("/api/domains/", { method: "POST", body: JSON.stringify({ user_id: userId, domain_name: domainName }) }),
    verify: (domainId: string) => apiFetch(`/api/domains/${domainId}/verify`),
  },
  scans: {
    trigger: (domainId: string) =>
      apiFetch("/api/scans/", { method: "POST", body: JSON.stringify({ domain_id: domainId }) }),
    get: (scanId: string) => apiFetch(`/api/scans/${scanId}`),
    listByDomain: (domainId: string) => apiFetch(`/api/scans/domain/${domainId}`),
  },
  findings: {
    getByScan: (scanId: string) => apiFetch(`/api/findings/scan/${scanId}`),
    getNewByScan: (scanId: string) => apiFetch(`/api/findings/scan/${scanId}/new`),
  },
};
