import React from "react";
import { ShieldAlert, EyeOff } from "lucide-react";
import { TID } from "@/lib/testIds";

const reasonLabel = {
  ads: "AD / TRACKER",
  seo_farms: "SEO FARM",
  mainstream: "MAINSTREAM",
  paywalled: "PAYWALLED",
  ai_generated: "AI-JUNK",
};

const reasonColor = {
  ads: "#E63946",
  seo_farms: "#E63946",
  mainstream: "#F4A261",
  paywalled: "#F4A261",
  ai_generated: "#1D3557",
};

export default function FilteredPanel({ filtered, stats }) {
  const totalBlocked = Object.values(stats || {}).reduce((a, b) => a + b, 0);

  return (
    <div data-testid={TID.filteredPanel} className="border border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#E63946] flex items-center gap-1.5">
              <ShieldAlert size={11} />
              Transparency
            </div>
            <div className="font-display font-black text-base tracking-tight">What Got Filtered</div>
          </div>
          <div className="font-mono text-2xl font-black tabular-nums">{totalBlocked}</div>
        </div>
      </div>
      <div className="max-h-[420px] overflow-y-auto divide-y divide-neutral-100">
        {filtered?.length === 0 && (
          <div className="p-4 text-xs text-neutral-400 font-mono">
            Nothing filtered on this search.
          </div>
        )}
        {filtered?.map((f, i) => (
          <div key={i} className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="font-mono text-[9px] uppercase tracking-widest text-white px-1.5 py-0.5"
                style={{ background: reasonColor[f.filter_reason] || "#111" }}
              >
                <EyeOff size={9} className="inline mr-1" />
                {reasonLabel[f.filter_reason] || f.filter_reason}
              </span>
              <span className="font-mono text-[10px] text-neutral-500 truncate">{f.domain}</span>
            </div>
            <div className="text-xs text-neutral-700 line-clamp-2">{f.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
