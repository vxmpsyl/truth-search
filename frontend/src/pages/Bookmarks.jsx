import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ArrowRight, BookmarkX } from "lucide-react";
import TopBar from "@/components/TopBar";
import { listBookmarks, deleteBookmark } from "@/lib/api";
import { TID } from "@/lib/testIds";

export default function Bookmarks() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listBookmarks().then(setItems).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => { await deleteBookmark(id); load(); };

  return (
    <div className="min-h-screen u-bg">
      <TopBar />
      <main className="max-w-[900px] mx-auto px-6 py-10">
        <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-2">The Vault</div>
        <h1 className="font-serif-display text-4xl mb-8">Saved excavations</h1>

        {loading && <div className="font-mono text-xs u-muted">Loading...</div>}
        {!loading && items.length === 0 && (
          <div className="card-cozy p-12 text-center">
            <BookmarkX size={32} className="mx-auto u-muted mb-3 opacity-40" />
            <div className="font-serif-display text-xl">Vault is empty</div>
            <div className="text-sm u-muted mt-1">Save searches from any results page to build your archive.</div>
            <Link to="/" className="inline-flex mt-5 btn-cozy btn-primary">Start excavating</Link>
          </div>
        )}

        <div data-testid={TID.bookmarksList} className="space-y-2">
          {items.map((b) => {
            const activeFilters = Object.entries(b.filters || {}).filter(([, v]) => v).map(([k]) => k.replace("hide_", ""));
            return (
              <div key={b.id} className="card-cozy flex items-center gap-4 p-4 group">
                <div className="flex-1 min-w-0">
                  <Link to={`/search?q=${encodeURIComponent(b.query)}`} className="font-serif-display text-lg hover:u-accent block truncate">{b.query}</Link>
                  <div className="font-mono text-[10px] uppercase tracking-widest u-muted mt-1 flex flex-wrap gap-1.5">
                    <span>{new Date(b.created_at).toLocaleDateString()}</span>
                    {activeFilters.map((f) => (
                      <span key={f} className="rounded-full px-2 u-surface-2">{f}</span>
                    ))}
                  </div>
                </div>
                <Link to={`/search?q=${encodeURIComponent(b.query)}`} className="btn-cozy">Re-run <ArrowRight size={11} /></Link>
                <button onClick={() => remove(b.id)} data-testid={TID.bookmarkDelete} className="btn-cozy !p-2 hover:text-[color:var(--u-danger)]">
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
