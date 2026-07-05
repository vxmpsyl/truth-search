import React from "react";
import { Link, useLocation } from "react-router-dom";
import { EyeOff, BookmarkCheck, Search as SearchIcon } from "lucide-react";
import { TID } from "@/lib/testIds";

export default function TopBar({ anonymous, setAnonymous, showAnonToggle = true }) {
  const loc = useLocation();
  const onSearchPage = loc.pathname.startsWith("/search");

  return (
    <header className="border-b border-neutral-200 bg-white sticky top-0 z-30">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 py-3">
        <Link to="/" data-testid={TID.navHome} className="flex items-center gap-2 group">
          <div className="w-8 h-8 border border-black flex items-center justify-center bg-black text-white group-hover:bg-white group-hover:text-black transition-colors">
            <SearchIcon size={16} />
          </div>
          <div className="font-display font-black text-lg tracking-tight">UNEARTH</div>
          <div className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest border-l border-neutral-300 pl-2 ml-1 hidden sm:block">
            deep search · no ads · no censors
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          {showAnonToggle && (
            <button
              onClick={() => setAnonymous(!anonymous)}
              data-testid={TID.anonymousToggle}
              className={`font-mono text-[11px] uppercase tracking-widest border px-3 py-1.5 flex items-center gap-2 transition-colors ${
                anonymous
                  ? "bg-[#F4A261] text-black border-black"
                  : "bg-white text-black border-neutral-300 hover:border-black"
              }`}
            >
              <EyeOff size={12} />
              {anonymous ? "ANON: ON" : "ANON: OFF"}
            </button>
          )}
          <Link
            to="/bookmarks"
            data-testid={TID.navBookmarks}
            className="font-mono text-[11px] uppercase tracking-widest border border-neutral-300 hover:border-black px-3 py-1.5 flex items-center gap-2 bg-white"
          >
            <BookmarkCheck size={12} />
            Vault
          </Link>
        </nav>
      </div>
    </header>
  );
}
