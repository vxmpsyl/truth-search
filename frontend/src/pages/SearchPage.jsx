import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Loader2, Bookmark, Columns } from "lucide-react";
import { toast } from "sonner";
import TopBar from "@/components/TopBar";
import FilterSidebar from "@/components/FilterSidebar";
import ResultCard from "@/components/ResultCard";
import SynthesisPanel from "@/components/SynthesisPanel";
import FilteredPanel from "@/components/FilteredPanel";
import { runSearch, runCompare, saveBookmark } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { TID } from "@/lib/testIds";

export default function SearchPage() {
  const { settings } = useSettings();
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [input, setInput] = useState(q);
  const [data, setData] = useState(null);
  const [compareData, setCompareData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [sourceFilter, setSourceFilter] = useState("all");
  const navigate = useNavigate();

  useEffect(() => { setInput(q); }, [q]);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setCompareData(null);
    runSearch(q, settings.filters, settings.anonymous, settings.customBlocklist, settings.enabledSources)
      .then(setData)
      .catch((e) => toast.error("Search failed: " + e.message))
      .finally(() => setLoading(false));
  }, [q, JSON.stringify(settings.filters), settings.anonymous, JSON.stringify(settings.customBlocklist), JSON.stringify(settings.enabledSources)]);

  useEffect(() => {
    if (!compareMode || !q) return;
    runCompare(q, settings.filters, settings.customBlocklist, settings.enabledSources)
      .then(setCompareData).catch(() => {});
  }, [compareMode, q, JSON.stringify(settings.filters), JSON.stringify(settings.customBlocklist)]);

  const submit = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    navigate(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  const bookmark = async () => {
    try {
      await saveBookmark({ query: q, filters: settings.filters });
      toast.success("Saved to Vault");
    } catch (e) { toast.error("Save failed"); }
  };

  const sourceCounts = useMemo(() => {
    if (!data?.results) return { _total: 0 };
    const c = { _total: data.results.length };
    data.results.forEach((r) => { c[r.source] = (c[r.source] || 0) + 1; });
    return c;
  }, [data]);

  const visibleResults = useMemo(() => {
    if (!data?.results) return [];
    if (sourceFilter === "all") return data.results;
    return data.results.filter((r) => r.source === sourceFilter);
  }, [data, sourceFilter]);

  return (
    <div className="min-h-screen u-bg">
      <TopBar />

      <div className="border-b u-border" style={{ borderColor: "var(--u-border)", background: "color-mix(in srgb, var(--u-bg) 88%, transparent)" }}>
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center gap-3">
          <form onSubmit={submit} className="flex-1 flex items-stretch gap-2 p-1.5 rounded-2xl u-surface" style={{ border: "1px solid var(--u-border-strong)" }}>
            <div className="flex items-center pl-3 pr-2"><Search size={16} className="u-muted" /></div>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              data-testid={TID.heroSearchInput}
              className="flex-1 px-2 py-2 outline-none font-serif-display text-base bg-transparent"
              placeholder="Refine your search..."
              style={{ color: "var(--u-text)" }}
            />
            <button type="submit" data-testid={TID.heroSearchBtn} className="btn-cozy btn-primary">
              Search
            </button>
          </form>

          <button
            onClick={() => setCompareMode(!compareMode)}
            data-testid={TID.compareToggle}
            className={`btn-cozy ${compareMode ? "btn-primary" : ""}`}
            style={compareMode ? { background: "var(--u-blue)", borderColor: "var(--u-blue)", color: "white" } : {}}
          >
            <Columns size={13} />
            Compare
          </button>
          <button onClick={bookmark} disabled={!q} data-testid={TID.bookmarkBtn} className="btn-cozy disabled:opacity-40">
            <Bookmark size={13} />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>

        {data && !loading && (
          <div className="max-w-[1400px] mx-auto px-6 pb-3 flex items-center gap-4 font-mono text-[10px] uppercase tracking-widest u-muted">
            <span><span className="u-text font-bold">{data.total_kept}</span> surfaced</span>
            <span className="opacity-40">·</span>
            <span style={{ color: "var(--u-danger)" }} className="font-bold">{data.total_filtered}</span>
            <span>filtered</span>
            <span className="opacity-40">·</span>
            <span>{settings.anonymous ? "anon on" : "logged"}</span>
            {settings.customBlocklist.length > 0 && (
              <>
                <span className="opacity-40">·</span>
                <span>{settings.customBlocklist.length} custom blocks</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="max-w-[1400px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3">
            <FilterSidebar
              stats={data?.filter_stats}
              sourceFilter={sourceFilter}
              setSourceFilter={setSourceFilter}
              sourceCounts={sourceCounts}
            />
          </div>

          <div className={`${compareMode ? "lg:col-span-5" : "lg:col-span-6"}`}>
            {loading && (
              <div className="flex items-center gap-2 text-sm u-muted font-mono">
                <Loader2 size={14} className="animate-spin" /> Querying {settings.enabledSources.length} sources...
              </div>
            )}
            {!loading && data && (
              <>
                <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-4">
                  Results · {visibleResults.length} shown
                </div>
                <div data-testid={TID.resultsList} className="space-y-3">
                  {visibleResults.map((r, i) => <ResultCard key={i} item={r} index={i + 1} />)}
                  {visibleResults.length === 0 && (
                    <div className="card-cozy p-10 text-center">
                      <div className="font-serif-display text-lg mb-1">Nothing to show</div>
                      <div className="text-sm u-muted">Loosen your filters or try a broader query.</div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className={`${compareMode ? "lg:col-span-4" : "lg:col-span-3"} space-y-4`}>
            {compareMode && compareData ? (
              <MainstreamPane data={compareData} />
            ) : (
              <>
                {settings.showSynthesis && <SynthesisPanel query={q} results={data?.results || []} />}
                {settings.showFiltered && <FilteredPanel filtered={data?.filtered_out || []} stats={data?.filter_stats} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MainstreamPane({ data }) {
  return (
    <div className="card-cozy overflow-hidden">
      <div className="p-4 border-b u-border" style={{ background: "var(--u-accent-soft)" }}>
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--u-danger)" }}>Mainstream Feed</div>
        <div className="font-serif-display text-lg">What Google would show</div>
        <div className="text-xs u-muted mt-1">{data.mainstream.filter(r => r.is_ad).length} ads · {data.mainstream.length - data.mainstream.filter(r => r.is_ad).length} results</div>
      </div>
      <div className="max-h-[calc(100vh-260px)] overflow-y-auto">
        {data.mainstream.map((r, i) => (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 border-b u-border last:border-b-0 hover:u-surface-2"
            style={r.is_ad ? { background: "color-mix(in srgb, var(--u-danger) 8%, transparent)" } : {}}
          >
            <div className="flex items-center gap-2 mb-1">
              {r.is_ad && (
                <span className="rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest" style={{ background: "var(--u-danger)", color: "white" }}>AD</span>
              )}
              <span className="font-mono text-[10px] u-muted truncate">{r.domain}</span>
            </div>
            <div className="font-serif-display text-sm leading-snug">{r.title}</div>
            <div className="text-xs u-muted mt-1 line-clamp-2">{r.snippet}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
