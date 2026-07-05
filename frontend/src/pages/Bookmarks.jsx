import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ArrowRight, BookmarkX } from "lucide-react";
import TopBar from "@/components/TopBar";
import { listBookmarks, deleteBookmark } from "@/lib/api";
import { TID } from "@/lib/testIds";

export default function Bookmarks({ anonymous, setAnonymous }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listBookmarks().then(setItems).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await deleteBookmark(id);
    load();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <TopBar anonymous={anonymous} setAnonymous={setAnonymous} />
      <main className="max-w-[1000px] mx-auto px-6 py-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-neutral-500 mb-2">The Vault</div>
        <h1 className="font-display font-black text-4xl tracking-tight mb-8">Saved Excavations</h1>

        {loading && <div className="font-mono text-xs text-neutral-500">Loading...</div>}
        {!loading && items.length === 0 && (
          <div className="border border-dashed border-neutral-300 p-12 text-center">
            <BookmarkX size={28} className="mx-auto text-neutral-300 mb-3" />
            <div className="font-display text-lg">Vault is empty</div>
            <div className="text-sm text-neutral-500 mt-1">Save searches from any results page to build your archive.</div>
            <Link to="/" className="inline-block mt-4 font-mono text-[10px] uppercase tracking-widest border border-black px-3 py-2 bg-black text-white">
              Start Excavating
            </Link>
          </div>
        )}

        <div data-testid={TID.bookmarksList} className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
          {items.map((b) => {
            const activeFilters = Object.entries(b.filters || {})
              .filter(([, v]) => v).map(([k]) => k.replace("hide_", ""));
            return (
              <div key={b.id} className="flex items-center gap-4 py-4 group">
                <div className="flex-1 min-w-0">
                  <Link to={`/search?q=${encodeURIComponent(b.query)}`} className="font-display text-lg hover:underline block truncate">
                    {b.query}
                  </Link>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 mt-1 flex flex-wrap gap-1">
                    <span>{new Date(b.created_at).toLocaleDateString()}</span>
                    {activeFilters.map((f) => (
                      <span key={f} className="border border-neutral-300 px-1.5">{f}</span>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/search?q=${encodeURIComponent(b.query)}`}
                  className="font-mono text-[10px] uppercase tracking-widest border border-neutral-300 hover:border-black px-2 py-1.5 flex items-center gap-1"
                >
                  Re-run <ArrowRight size={11} />
                </Link>
                <button
                  onClick={() => remove(b.id)}
                  data-testid={TID.bookmarkDelete}
                  className="p-2 text-neutral-400 hover:text-[#E63946]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
