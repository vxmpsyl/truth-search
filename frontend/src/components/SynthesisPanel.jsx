import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { streamSynthesis } from "@/lib/api";
import { TID } from "@/lib/testIds";

export default function SynthesisPanel({ query, results }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const run = () => {
    setText("");
    setErr(null);
    setLoading(true);
    streamSynthesis(
      query,
      results.slice(0, 12),
      (delta) => setText((t) => t + delta),
      () => setLoading(false),
      (e) => { setErr(e); setLoading(false); }
    );
  };

  return (
    <div data-testid={TID.synthesisPanel} className="border border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 p-4 flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#1D3557]">AI Synthesis</div>
          <div className="font-display font-black text-base tracking-tight">Uncensored Read</div>
        </div>
        <button
          onClick={run}
          disabled={loading || !results?.length}
          data-testid={TID.synthesizeBtn}
          className="font-mono text-[10px] uppercase tracking-widest border border-black px-3 py-1.5 bg-black text-white hover:bg-white hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          {loading ? "Weaving" : "Synthesize"}
        </button>
      </div>
      <div className="p-4 min-h-[180px] text-sm leading-relaxed text-neutral-800 whitespace-pre-wrap">
        {text || (
          <div className="text-neutral-400 font-mono text-xs">
            {results?.length
              ? "Click Synthesize to have Claude read all sources and surface what mainstream engines suppress."
              : "Run a search first."}
          </div>
        )}
        {loading && <span className="blink font-mono">▊</span>}
        {err && <div className="mt-2 border border-[#E63946] text-[#E63946] p-2 font-mono text-xs">{err}</div>}
      </div>
    </div>
  );
}
