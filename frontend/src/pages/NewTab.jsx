import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight, Clock, Bookmark } from "lucide-react";
import TopBar from "@/components/TopBar";
import { listBookmarks, fetchTrending } from "@/lib/api";
import { TID } from "@/lib/testIds";

export default function NewTab() {
  const [q, setQ] = useState("");
  const [bookmarks, setBookmarks] = useState([]);
  const [trending, setTrending] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    listBookmarks().then((b) => setBookmarks(b.slice(0, 6))).catch(() => {});
    fetchTrending().then(setTrending).catch(() => {});
  }, []);

  const submit = (e) => {
    e?.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Late night." : hour < 12 ? "Good morning." : hour < 18 ? "Good afternoon." : "Good evening.";

  return (
    <div className="min-h-screen u-bg">
      <TopBar />
      <main className="max-w-[900px] mx-auto px-6 pt-16 pb-16 relative">
        <div className="absolute inset-0 grain opacity-40 pointer-events-none" />
        <div className="relative">
          <div className="font-mono text-[10px] uppercase tracking-widest u-muted mb-2">
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </div>
          <h1 className="font-serif-display text-5xl mb-2">{greeting}</h1>
          <p className="u-muted text-lg">What are you looking to unearth today?</p>

          <form onSubmit={submit} className="mt-8">
            <div className="flex items-stretch gap-2 p-2 rounded-3xl u-surface" style={{ border: "1px solid var(--u-border-strong)", boxShadow: "0 20px 60px -30px rgba(0,0,0,0.15)" }}>
              <div className="flex items-center pl-4 pr-2">
                <Search size={20} className="u-muted" />
              </div>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ask anything..."
                data-testid={TID.heroSearchInput}
                className="flex-1 px-2 py-4 text-lg font-serif-display outline-none bg-transparent"
                style={{ color: "var(--u-text)" }}
                autoFocus
              />
              <button type="submit" data-testid={TID.heroSearchBtn} className="btn-cozy btn-primary !px-6 !rounded-2xl">
                Search <ArrowRight size={16} />
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
            <div className="card-cozy p-5">
              <div className="flex items-center gap-2 mb-3">
                <Bookmark size={14} className="u-accent" />
                <div className="font-serif-display text-lg">Your Vault</div>
              </div>
              {bookmarks.length === 0 ? (
                <div className="text-sm u-muted italic">No saved searches yet.</div>
              ) : (
                <div className="space-y-1.5">
                  {bookmarks.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(b.query)}`)}
                      className="block w-full text-left rounded-lg u-surface-2 px-3 py-2 hover:u-border-strong text-sm truncate"
                    >
                      {b.query}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card-cozy p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={14} className="u-accent" />
                <div className="font-serif-display text-lg">Community pulse</div>
              </div>
              {trending.length === 0 ? (
                <div className="text-sm u-muted italic">No trending queries yet. Be the first.</div>
              ) : (
                <div className="space-y-1.5">
                  {trending.map((t, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(t.query)}`)}
                      className="w-full text-left rounded-lg u-surface-2 px-3 py-2 flex items-center justify-between text-sm hover:u-border-strong"
                    >
                      <span className="truncate">{t.query}</span>
                      <span className="font-mono text-[10px] u-muted flex-shrink-0 ml-2">×{t.count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
