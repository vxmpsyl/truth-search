import React from "react";
import { Switch } from "@/components/ui/switch";
import { Shield, Bot, DollarSign, Newspaper, Sparkles } from "lucide-react";
import { TID } from "@/lib/testIds";

const rows = [
  { key: "hide_ads", label: "Ads & Trackers", desc: "Doubleclick, Taboola, Outbrain, sponsored links.", icon: Shield, tid: TID.filterAds },
  { key: "hide_seo_farms", label: "SEO Farms", desc: "Quora, WikiHow, Buzzfeed, Chegg, listicle mills.", icon: Bot, tid: TID.filterSeo },
  { key: "hide_paywalled", label: "Paywalled", desc: "NYT, WSJ, FT, Bloomberg, The Atlantic.", icon: DollarSign, tid: TID.filterPaywalled },
  { key: "hide_mainstream", label: "Mainstream Media", desc: "CNN, BBC, Fox, Reuters, MSNBC, Guardian.", icon: Newspaper, tid: TID.filterMainstream },
  { key: "hide_ai_generated", label: "AI-Generated Junk", desc: "Known AI content farms and article spinners.", icon: Sparkles, tid: TID.filterAiGen },
];

export default function FilterSidebar({ filters, setFilters, stats, sourceFilter, setSourceFilter, sourceCounts }) {
  const toggle = (k) => setFilters({ ...filters, [k]: !filters[k] });

  const sources = [
    { key: "all", label: "All", tid: TID.sourceFilterAll },
    { key: "Reddit", label: "Reddit", tid: TID.sourceFilterReddit },
    { key: "Hacker News", label: "HN", tid: TID.sourceFilterHN },
    { key: "arXiv", label: "arXiv", tid: TID.sourceFilterArxiv },
    { key: "Archive.org", label: "Archive", tid: TID.sourceFilterArchive },
    { key: "Wikipedia", label: "Wikipedia", tid: TID.sourceFilterWikipedia },
    { key: "DuckDuckGo", label: "DDG" },
  ];

  return (
    <aside className="border-r border-neutral-200 bg-white">
      <div className="p-5 border-b border-neutral-200">
        <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 mb-1">01 · Filters</div>
        <h2 className="font-display font-black text-lg tracking-tight">Censorship Shield</h2>
      </div>

      <div className="divide-y divide-neutral-200">
        {rows.map(({ key, label, desc, icon: Icon, tid }) => (
          <label key={key} className="flex gap-3 p-5 cursor-pointer hover:bg-neutral-50">
            <Icon size={16} className="mt-0.5 flex-shrink-0 text-black" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-sm font-normal">{label}</div>
                <Switch
                  checked={!!filters[key]}
                  onCheckedChange={() => toggle(key)}
                  data-testid={tid}
                />
              </div>
              <div className="text-[11px] text-neutral-500 mt-1 font-mono leading-relaxed">
                {desc}
              </div>
              {stats && stats[key.replace("hide_", "")] > 0 && filters[key] && (
                <div className="mt-2 inline-block font-mono text-[10px] uppercase tracking-widest bg-[#E63946] text-white px-1.5 py-0.5">
                  {stats[key.replace("hide_", "")]} blocked
                </div>
              )}
            </div>
          </label>
        ))}
      </div>

      <div className="p-5 border-t border-neutral-200">
        <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 mb-3">02 · Source</div>
        <div className="flex flex-wrap gap-1.5">
          {sources.map((s) => {
            const active = sourceFilter === s.key;
            const count = s.key === "all" ? (sourceCounts?._total || 0) : (sourceCounts?.[s.key] || 0);
            return (
              <button
                key={s.key}
                onClick={() => setSourceFilter(s.key)}
                data-testid={s.tid}
                className={`font-mono text-[10px] uppercase tracking-widest border px-2 py-1 flex items-center gap-1.5 transition-colors ${
                  active ? "bg-black text-white border-black" : "bg-white border-neutral-300 hover:border-black"
                }`}
              >
                {s.label}
                <span className={`tabular-nums ${active ? "text-neutral-300" : "text-neutral-400"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
