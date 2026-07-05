import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Loader2, Bookmark, Columns, X } from "lucide-react";
import { toast } from "sonner";
import TopBar from "@/components/TopBar";
import FilterSidebar from "@/components/FilterSidebar";
import ResultCard from "@/components/ResultCard";
import SynthesisPanel from "@/components/SynthesisPanel";
import FilteredPanel from "@/components/FilteredPanel";
import { runSearch, runCompare, saveBookmark } from "@/lib/api";
import { TID } from "@/lib/testIds";

const DEFAULT_FILTERS = {
  hide_ads: true,
  hide_seo_farms: true,
  hide_mainstream: false,
  hide_paywalled: false,
  hide_ai_generated: false,
};

export default function SearchPage({ anonymous, setAnonymous }) {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const [input, setInput] = useState(q);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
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
    runSearch(q, filters, anonymous)
      .then(setData)
      .catch((e) => toast.error("Search failed: " + e.message))
      .finally(() => setLoading(false));
  }, [q, JSON.stringify(filters), anonymous]);

  useEffect(() => {
    if (!compareMode || !q) return;
    runCompare(q, filters).then(setCompareData).catch(() => {});
  }, [compareMode, q, JSON.stringify(filters)]);

  const submit = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    navigate(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  const bookmark = async () => {
    try {
      await saveBookmark({ query: q, filters });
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
    <div className="min-h-screen bg-[#FAFAFA]">
      <TopBar anonymous={anonymous} setAnonymous={setAnonymous} />

      {/* Search bar row */}
      <div className="border-b border-neutral-200 bg-white sticky top-[57px] z-20">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center gap-3">
          <form onSubmit={submit} className="flex-1 flex items-stretch border border-black bg-white">
            <div className="flex items-center pl-3 pr-2 border-r border-neutral-300">
              <Search size={16} />
            </div>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              data-testid={TID.heroSearchInput}
              className="flex-1 px-3 py-2.5 outline-none font-display bg-transparent"
              placeholder="Refine your search..."
            />
            <button
              type="submit"
              data-testid={TID.heroSearchBtn}
              className="bg-black text-white px-4 font-mono text-[11px] uppercase tracking-widest hover:bg-neutral-800"
            >
              Search
            </button>
          </form>

          <button
            onClick={() => setCompareMode(!compareMode)}
            data-testid={TID.compareToggle}
            className={`font-mono text-[10px] uppercase tracking-widest border px-3 py-2 flex items-center gap-1.5 ${
              compareMode ? "bg-[#1D3557] text-white border-[#1D3557]" : "border-neutral-300 hover:border-black bg-white"
            }`}
          >
            <Columns size={12} />
            Compare
          </button>
          <button
            onClick={bookmark}
            data-testid={TID.bookmarkBtn}
            disabled={!q}
            className="font-mono text-[10px] uppercase tracking-widest border border-neutral-300 hover:border-black bg-white px-3 py-2 flex items-center gap-1.5 disabled:opacity-40"
          >
            <Bookmark size={12} />
            Save
          </button>
        </div>

        {data && !loading && (
          <div className="max-w-[1400px] mx-auto px-6 pb-3 flex items-center gap-4 font-mono text-[10px] uppercase tracking-widest text-neutral-500">
            <span><span className="text-black font-bold">{data.total_kept}</span> surfaced</span>
            <span className="text-neutral-300">·</span>
            <span><span className="text-[#E63946] font-bold">{data.total_filtered}</span> filtered</span>
            <span className="text-neutral-300">·</span>
            <span>{anonymous ? "◉ anon" : "○ logged"}</span>
          </div>
        )}
      </div>

      {/* Main grid */}
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-120px)]">
          {/* Left filters */}
          <div className="lg:col-span-3">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              stats={data?.filter_stats}
              sourceFilter={sourceFilter}
              setSourceFilter={setSourceFilter}
              sourceCounts={sourceCounts}
            />
          </div>

          {/* Center results */}
          <div className={`${compareMode ? "lg:col-span-5" : "lg:col-span-6"} border-r border-neutral-200 p-6`}>
            {loading && (
              <div className="flex items-center gap-2 text-sm text-neutral-500 font-mono">
                <Loader2 size={14} className="animate-spin" /> Querying 6 sources in parallel...
              </div>
            )}

            {!loading && data && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 mb-4">
                  Results · {visibleResults.length} shown
                </div>
                {compareMode && compareData && (
                  <div className="mb-4 border border-[#1D3557] bg-[#1D3557]/5 p-3">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#1D3557]">
                      Unearth Feed
                    </div>
                    <div className="text-xs text-neutral-600 mt-1">
                      Compare mode active. See mainstream-style results in the right panel →
                    </div>
                  </div>
                )}
                <div data-testid={TID.resultsList} className="space-y-3">
                  {visibleResults.map((r, i) => (
                    <ResultCard key={i} item={r} index={i + 1} />
                  ))}
                  {visibleResults.length === 0 && (
                    <div className="text-sm text-neutral-500 font-mono border border-dashed border-neutral-300 p-8 text-center">
                      No results after filters. Try loosening filters.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className={`${compareMode ? "lg:col-span-4" : "lg:col-span-3"} p-6 space-y-4`}>
            {compareMode && compareData ? (
              <MainstreamPane data={compareData} />
            ) : (
              <>
                <SynthesisPanel query={q} results={data?.results || []} />
                <FilteredPanel filtered={data?.filtered_out || []} stats={data?.filter_stats} />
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
    <div className="border border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 p-4">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#E63946]">Mainstream Feed</div>
        <div className="font-display font-black text-base tracking-tight">What Google would show you</div>
      </div>
      <div className="divide-y divide-neutral-100 max-h-[calc(100vh-260px)] overflow-y-auto">
        {data.mainstream.map((r, i) => (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`block p-4 hover:bg-neutral-50 ${r.is_ad ? "bg-[#E63946]/5 border-l-4 border-[#E63946]" : ""}`}
          >
            <div className="flex items-center gap-2 mb-1">
              {r.is_ad && (
                <span className="font-mono text-[9px] uppercase tracking-widest bg-[#E63946] text-white px-1.5 py-0.5">AD</span>
              )}
              <span className="font-mono text-[10px] text-neutral-500 truncate">{r.domain}</span>
            </div>
            <div className="font-display text-sm leading-snug">{r.title}</div>
            <div className="text-xs text-neutral-600 mt-1 line-clamp-2">{r.snippet}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
