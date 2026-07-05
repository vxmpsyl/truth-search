import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight, Layers, Shield, Sparkles } from "lucide-react";
import TopBar from "@/components/TopBar";
import { TID } from "@/lib/testIds";

const EXAMPLES = [
  "COVID-19 lab leak evidence",
  "cold fusion 2025 breakthroughs",
  "seed oils inflammation",
  "Havana syndrome causes",
  "Ivermectin trials data",
  "MK-Ultra declassified files",
];

export default function Landing() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e?.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="min-h-screen u-bg">
      <TopBar />
      <main className="relative overflow-hidden">
        <div className="absolute inset-0 grain opacity-70 pointer-events-none" />
        <div className="max-w-[1000px] mx-auto px-6 pt-20 pb-20 relative">
          <div className="inline-flex items-center gap-2 chip mb-8">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--u-green)" }} />
            9 sources · v1.1 · Feb 2026
          </div>

          <h1 className="font-serif-display text-5xl sm:text-6xl lg:text-7xl leading-[1.02] max-w-4xl">
            Search what<br />
            <span className="italic" style={{ color: "var(--u-accent)" }}>the algorithm</span> would rather<br />
            you never find.
          </h1>

          <p className="mt-8 text-lg max-w-2xl leading-relaxed" style={{ color: "var(--u-muted)" }}>
            Unearth queries nine corners of the raw internet — Reddit, Hacker News, arXiv, Archive.org,
            Wikipedia, Lobsters, Stack Overflow, GitHub, DuckDuckGo — then strips out ads, SEO farms,
            paywalls, and anything <em>you</em> tell it to.
          </p>

          <form onSubmit={submit} className="mt-10">
            <div className="flex items-stretch gap-2 p-2 rounded-3xl u-surface" style={{ border: "1px solid var(--u-border-strong)", boxShadow: "0 20px 60px -30px rgba(0,0,0,0.15)" }}>
              <div className="flex items-center pl-4 pr-2">
                <Search size={20} style={{ color: "var(--u-muted)" }} />
              </div>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Type a query the establishment would rather bury..."
                data-testid={TID.heroSearchInput}
                className="flex-1 px-2 py-4 text-lg font-serif-display outline-none bg-transparent"
                style={{ color: "var(--u-text)" }}
                autoFocus
              />
              <button
                type="submit"
                data-testid={TID.heroSearchBtn}
                className="btn-cozy btn-primary !px-6 !py-3 !rounded-2xl"
              >
                Excavate
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest u-muted mr-1">Try:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(ex)}`)}
                  className="chip hover:chip-active"
                >
                  {ex}
                </button>
              ))}
            </div>
          </form>

          <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: Layers, stat: "9 sources", label: "Meta-searched", desc: "DDG, Wikipedia, Reddit, HN, arXiv, Archive, Lobsters, StackExchange, GitHub — in parallel." },
              { icon: Shield, stat: "80+ blocks", label: "Filtered", desc: "Ad networks, SEO mills, paywalls, AI content farms — plus your own custom blocklist." },
              { icon: Sparkles, stat: "Claude 4.6", label: "Synthesized", desc: "Reads all sources and surfaces contradictions mainstream engines flatten." },
            ].map((f, i) => (
              <div key={i} className="card-cozy p-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: "var(--u-accent-soft)" }}>
                  <f.icon size={18} className="u-accent" />
                </div>
                <div className="font-serif-display text-3xl">{f.stat}</div>
                <div className="font-mono text-[11px] uppercase tracking-widest u-muted mt-1">{f.label}</div>
                <div className="text-sm mt-3 leading-relaxed" style={{ color: "var(--u-muted)" }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
