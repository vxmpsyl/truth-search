import React from "react";
import { Switch } from "@/components/ui/switch";
import { Shield, Bot, DollarSign, Newspaper, Sparkles } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { TID } from "@/lib/testIds";

const rows = [
  { key: "hide_ads", label: "Ads & Trackers", desc: "Doubleclick, Taboola, sponsored links.", icon: Shield, tid: TID.filterAds },
  { key: "hide_seo_farms", label: "SEO Farms", desc: "Quora, WikiHow, Buzzfeed, listicle mills.", icon: Bot, tid: TID.filterSeo },
  { key: "hide_paywalled", label: "Paywalled", desc: "NYT, WSJ, FT, The Atlantic.", icon: DollarSign, tid: TID.filterPaywalled },
  { key: "hide_mainstream", label: "Mainstream Media", desc: "CNN, BBC, Fox, Reuters, Guardian.", icon: Newspaper, tid: TID.filterMainstream },
  { key: "hide_ai_generated", label: "AI-Generated Junk", desc: "Known AI content farms.", icon: Sparkles, tid: TID.filterAiGen },
];

const SOURCE_CHIPS = [
  { key: "all", label: "All", tid: TID.sourceFilterAll },
  { key: "Reddit", label: "Reddit", tid: TID.sourceFilterReddit },
  { key: "Hacker News", label: "HN", tid: TID.sourceFilterHN },
  { key: "arXiv", label: "arXiv", tid: TID.sourceFilterArxiv },
  { key: "Archive.org", label: "Archive", tid: TID.sourceFilterArchive },
  { key: "Wikipedia", label: "Wiki", tid: TID.sourceFilterWikipedia },
  { key: "Lobsters", label: "Lobsters" },
  { key: "StackExchange", label: "SO" },
  { key: "GitHub", label: "GitHub" },
  { key: "DuckDuckGo", label: "DDG" },
];

export default function FilterSidebar({ stats, sourceFilter, setSourceFilter, sourceCounts }) {
  const { settings, updateFilter } = useSettings();
  const { filters, customBlocklist } = settings;

  return (
    <aside className="card-cozy p-5 space-y-6">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-1">Censorship Shield</div>
        <h2 className="font-serif-display text-xl">Filters</h2>
      </div>

      <div className="space-y-2">
        {rows.map(({ key, label, desc, icon: Icon, tid }) => {
          const statKey = key.replace("hide_", "");
          const blocked = stats?.[statKey] || 0;
          return (
            <label
              key={key}
              className="flex gap-3 p-3 rounded-xl cursor-pointer transition-colors"
              style={{ background: filters[key] ? "var(--u-accent-soft)" : "transparent" }}
            >
              <Icon size={15} className="mt-0.5 flex-shrink-0" style={{ color: filters[key] ? "var(--u-accent)" : "var(--u-muted)" }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium">{label}</div>
                  <Switch
                    checked={!!filters[key]}
                    onCheckedChange={(v) => updateFilter(key, v)}
                    data-testid={tid}
                  />
                </div>
                <div className="text-[11px] u-muted mt-0.5 leading-relaxed">{desc}</div>
                {blocked > 0 && filters[key] && (
                  <div className="mt-1.5 inline-block font-mono text-[10px] u-accent">
                    {blocked} hidden
                  </div>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {customBlocklist.length > 0 && (
        <div className="p-3 rounded-xl u-surface-2">
          <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-2">Your blocklist</div>
          <div className="text-xs u-muted">{customBlocklist.length} domain{customBlocklist.length !== 1 ? "s" : ""} · {stats?.custom || 0} hidden</div>
        </div>
      )}

      <div>
        <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-2">Source</div>
        <div className="flex flex-wrap gap-1.5">
          {SOURCE_CHIPS.map((s) => {
            const active = sourceFilter === s.key;
            const count = s.key === "all" ? (sourceCounts?._total || 0) : (sourceCounts?.[s.key] || 0);
            return (
              <button
                key={s.key}
                onClick={() => setSourceFilter(s.key)}
                data-testid={s.tid}
                className={`chip ${active ? "chip-active" : ""}`}
              >
                {s.label}
                <span className="tabular-nums opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
