import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import TopBar from "@/components/TopBar";
import { TID } from "@/lib/testIds";

const EXAMPLES = [
  "COVID-19 lab leak evidence",
  "cold fusion breakthroughs 2025",
  "seed oils inflammation research",
  "Havana syndrome causes",
  "Ivermectin clinical trials",
];

export default function Landing({ anonymous, setAnonymous }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e?.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      <TopBar anonymous={anonymous} setAnonymous={setAnonymous} />

      <main className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
        <div className="max-w-[1100px] mx-auto px-6 pt-24 pb-16 relative">
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-neutral-500 mb-6 flex items-center gap-3">
            <span className="w-8 h-px bg-neutral-400" />
            v1.0 · index-004 · Feb 2026
          </div>

          <h1 className="font-display font-black text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95] max-w-4xl">
            Search what<br />
            <span className="bg-black text-white px-2 -mx-2">the algorithm</span><br />
            doesn't want you to.
          </h1>

          <p className="mt-8 text-neutral-600 text-lg max-w-2xl leading-relaxed">
            Unearth queries the raw internet — Reddit threads, Hacker News, arXiv preprints,
            Archive.org, forums, Wikipedia — then <span className="text-black font-medium">strips
            out ads, SEO farms, and paywalled gatekeepers</span>. What's left is the buried,
            unfiltered signal.
          </p>

          <form onSubmit={submit} className="mt-10">
            <div className="flex items-stretch border-2 border-black bg-white">
              <div className="flex items-center pl-4 pr-3 border-r border-black">
                <Search size={20} />
              </div>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Type a query the establishment would rather bury..."
                data-testid={TID.heroSearchInput}
                className="flex-1 px-4 py-5 text-lg font-display outline-none bg-transparent placeholder:text-neutral-400"
                autoFocus
              />
              <button
                type="submit"
                data-testid={TID.heroSearchBtn}
                className="bg-black text-white px-6 flex items-center gap-2 hover:bg-neutral-800 font-display font-normal text-base"
              >
                Excavate
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 mr-1">Try:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => { setQ(ex); navigate(`/search?q=${encodeURIComponent(ex)}`); }}
                  className="font-mono text-[11px] border border-neutral-300 hover:border-black bg-white px-2.5 py-1 hover:bg-black hover:text-white transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </form>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-neutral-200">
            {[
              { n: "01", label: "Meta-searched", stat: "6 sources", desc: "DuckDuckGo, Wikipedia, Reddit, HN, arXiv, Archive.org — queried in parallel." },
              { n: "02", label: "Filtered", stat: "80+ domains", desc: "Ad networks, SEO mills, paywalled gatekeepers, AI content farms — blocked by default." },
              { n: "03", label: "Synthesized", stat: "Claude Sonnet 4.6", desc: "AI reads all raw sources and surfaces the contradictions mainstream engines flatten." },
            ].map((f) => (
              <div key={f.n} className="p-6 border-r border-b border-neutral-200 last:border-r-0">
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{f.n}</div>
                <div className="font-display font-black text-3xl tracking-tight mt-2">{f.stat}</div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-neutral-500 mt-1">{f.label}</div>
                <div className="text-sm text-neutral-600 mt-3 leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-neutral-200 py-4 px-6 font-mono text-[10px] uppercase tracking-widest text-neutral-500 flex justify-between max-w-[1400px] mx-auto w-full">
        <div>Unearth · anonymous by choice · no trackers</div>
        <div>{anonymous ? "◉ anon mode active" : "○ standard mode"}</div>
      </footer>
    </div>
  );
}
