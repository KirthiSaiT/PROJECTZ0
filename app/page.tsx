import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-gray-800">
        <span className="text-xl font-bold tracking-tight">Driftwatch</span>
        <div className="flex gap-4">
          <Link href="/sign-in" className="text-sm text-gray-400 hover:text-white transition-colors">Sign in</Link>
          <Link href="/sign-up" className="text-sm bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-md transition-colors">Get started</Link>
        </div>
      </nav>

      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24">
        <div className="inline-flex items-center gap-2 bg-indigo-950 border border-indigo-800 text-indigo-300 text-xs px-3 py-1 rounded-full mb-8">
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
          Built by a bug bounty hunter, for security-conscious teams
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight max-w-3xl mb-6 leading-tight">
          Monitor your attack surface.<br />
          <span className="text-indigo-400">Alert on what&apos;s new.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mb-10">
          Driftwatch scans your public web apps like a bug bounty hunter — finding leaked secrets, shadow APIs, and known-vulnerable dependencies — then alerts only when something changes.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/sign-up" className="bg-indigo-600 hover:bg-indigo-500 px-8 py-3 rounded-md font-medium transition-colors">
            Start monitoring free
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-gray-800 border-t border-gray-800">
        {[
          { title: "Secrets Detection", desc: "16 secret patterns + Shannon entropy scan across every JS file your site loads.", icon: "🔑" },
          { title: "Shadow API Detection", desc: "Intercepts every XHR/fetch call. Flags unauthenticated and internal-looking endpoints.", icon: "👻" },
          { title: "CVE Fingerprinting", desc: "Detects library versions from JS and matches them against curated known-vulnerable ranges.", icon: "🔎" },
        ].map((f) => (
          <div key={f.title} className="bg-gray-950 px-8 py-10">
            <div className="text-3xl mb-4">{f.icon}</div>
            <h3 className="font-semibold text-white mb-2">{f.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-gray-800 px-8 py-6 text-center text-gray-600 text-xs">
        Driftwatch — only scans domains you own and verify. Built responsibly.
      </footer>
    </main>
  );
}
