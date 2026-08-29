import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AttackPathHero } from "@/components/marketing/attack-path-hero";
import {
  Waypoints,
  ShieldAlert,
  GitBranch,
  Gauge,
  FlaskConical,
  FileText,
} from "lucide-react";

const features = [
  { icon: Waypoints, title: "Asset & trust graph", body: "Model every workstation, identity, database, and the trust relationships that connect them." },
  { icon: GitBranch, title: "Attack-path generation", body: "From any entry point, see the lowest-effort route an attacker could take to a critical asset." },
  { icon: ShieldAlert, title: "MITRE ATT&CK mapping", body: "Every step in a path is mapped to a real technique — Valid Accounts, Remote Services, and more." },
  { icon: FlaskConical, title: "What-if simulation", body: "Toggle a control or patch a vulnerability, then instantly compare the before/after path." },
  { icon: Gauge, title: "Business-impact scoring", body: "Risk isn't just likelihood — see what a successful path would actually cost the business." },
  { icon: FileText, title: "Executive reporting", body: "Turn a scenario into a report leadership can read in two minutes." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-white/5">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
            <span className="inline-block h-2 w-2 rounded-full bg-neon shadow-neon" />
            CyberTwin
          </div>
          <nav className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <section className="container grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
        <div>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-neon/70">
            Enterprise cyber attack simulation
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            <span className="text-glow text-neon">&ldquo;What could an attacker</span>
            <br />
            actually do to this organization?&rdquo;
          </h1>
          <p className="mt-6 max-w-lg text-base text-muted-foreground">
            Vulnerability scanners tell you what&rsquo;s broken. CyberTwin tells you how those weaknesses,
            identities, and network relationships chain into a real path to your most critical assets —
            and what it costs to close it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/register">Build your first digital twin</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-2xl border border-white/5 bg-graphite/60 p-6">
          <AttackPathHero />
        </div>
      </section>

      <section className="border-t border-white/5 py-20">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            From findings to a reasoned attack path
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            CyberTwin creates a simplified digital model of your assets, identities, trust relationships,
            controls, and business criticality — then generates plausible attack paths from any entry point.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card-glass rounded-xl p-5">
                <f.icon className="h-5 w-5 text-neon" />
                <h3 className="mt-3 font-display text-sm font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>CyberTwin — a modeled digital twin for prioritization, not a substitute for a penetration test.</p>
          <p className="font-mono">Run only against systems you&rsquo;re authorized to assess.</p>
        </div>
      </footer>
    </div>
  );
}
