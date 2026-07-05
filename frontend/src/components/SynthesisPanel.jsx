import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { streamSynthesis } from "@/lib/api";
import { TID } from "@/lib/testIds";

export default function SynthesisPanel({ query, results }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const run = () => {
    setText(""); setErr(null); setLoading(true);
    streamSynthesis(
      query,
      results.slice(0, 12),
      (delta) => setText((t) => t + delta),
      () => setLoading(false),
      (e) => { setErr(e); setLoading(false); }
    );
  };

  return (
    <div data-testid={TID.synthesisPanel} className="card-cozy overflow-hidden">
      <div className="p-4 flex items-center justify-between" style={{ background: "var(--u-accent-soft)" }}>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest u-accent">AI Synthesis</div>
          <div className="font-serif-display text-lg leading-tight">Uncensored Read</div>
        </div>
        <button
          onClick={run}
          disabled={loading || !results?.length}
          data-testid={TID.synthesizeBtn}
          className="btn-cozy btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {loading ? "Weaving" : "Synthesize"}
        </button>
      </div>
      <div className="p-4 min-h-[160px] text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--u-text)" }}>
        {text || (
          <div className="u-muted italic text-sm">
            {results?.length
              ? "Tap Synthesize — Claude reads every source and surfaces the story mainstream engines flatten."
              : "Run a search first."}
          </div>
        )}
        {loading && <span className="blink font-mono">▊</span>}
        {err && (
          <div className="mt-3 rounded-lg p-3 text-xs" style={{ background: "var(--u-accent-soft)", color: "var(--u-danger)" }}>
            {err}
          </div>
        )}
      </div>
    </div>
  );
}
