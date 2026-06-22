"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import clsx from "clsx";
import { Shield, Globe, BarChart2 } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Overview", icon: BarChart2 },
  { href: "/domains",   label: "Domains",  icon: Globe },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">
      <aside className="w-56 border-r border-gray-800 flex flex-col py-6 px-4 shrink-0">
        <div className="flex items-center gap-2 px-2 mb-8">
          <Shield size={18} className="text-indigo-400" />
          <span className="font-bold text-sm tracking-tight">Driftwatch</span>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                pathname === href || pathname.startsWith(href + "/")
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-900"
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 px-3 py-2">
          <UserButton />
          <span className="text-xs text-gray-500">Account</span>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
