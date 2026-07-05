import React from "react";
import { ShieldAlert, EyeOff } from "lucide-react";
import { TID } from "@/lib/testIds";

const reasonLabel = {
  ads: "AD", seo_farms: "SEO", mainstream: "MAINSTREAM",
  paywalled: "PAYWALL", ai_generated: "AI-JUNK", custom: "YOUR BLOCK",
};

export default function FilteredPanel({ filtered, stats }) {
  const totalBlocked = Object.values(stats || {}).reduce((a, b) => a + b, 0);

  return (
    <div data-testid={TID.filteredPanel} className="card-cozy overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b u-border">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest flex items-center gap-1.5" style={{ color: "var(--u-danger)" }}>
            <ShieldAlert size={11} /> Transparency
          </div>
          <div className="font-serif-display text-lg">What got filtered</div>
        </div>
        <div className="font-serif-display text-3xl tabular-nums">{totalBlocked}</div>
      </div>
      <div className="max-h-[340px] overflow-y-auto">
        {filtered?.length === 0 && (
          <div className="p-4 text-xs u-muted italic">Nothing filtered on this search.</div>
        )}
        {filtered?.map((f, i) => (
          <div key={i} className="p-3 border-b u-border last:border-b-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest u-accent-soft" style={{ color: "var(--u-danger)" }}>
                <EyeOff size={9} className="inline mr-1" />
                {reasonLabel[f.filter_reason] || f.filter_reason}
              </span>
              <span className="font-mono text-[10px] u-muted truncate">{f.domain}</span>
            </div>
            <div className="text-xs line-clamp-2">{f.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
