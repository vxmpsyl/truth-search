import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EyeOff, BookmarkCheck, Search as SearchIcon, Settings, LayoutGrid } from "lucide-react";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useSettings } from "@/lib/settings";
import { TID } from "@/lib/testIds";

export default function TopBar() {
  const { settings, update } = useSettings();
  const [openSettings, setOpenSettings] = useState(false);
  const loc = useLocation();

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--u-bg) 82%, transparent)", borderBottom: "1px solid var(--u-border)" }}>
      <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 py-3">
        <Link to="/" data-testid={TID.navHome} className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center u-accent-bg text-white transition-transform group-hover:rotate-[-6deg]">
            <SearchIcon size={16} />
          </div>
          <div>
            <div className="font-serif-display font-black text-lg leading-none">Unearth</div>
            <div className="font-mono text-[9px] uppercase tracking-widest u-muted mt-0.5 hidden sm:block">
              deep search · no ads · yours
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            to="/newtab"
            className={`btn-cozy ${loc.pathname === "/newtab" ? "u-surface-2" : ""}`}
            title="New tab page"
          >
            <LayoutGrid size={13} />
            <span className="hidden sm:inline">New Tab</span>
          </Link>
          <button
            onClick={() => update({ anonymous: !settings.anonymous })}
            data-testid={TID.anonymousToggle}
            className={`btn-cozy ${settings.anonymous ? "u-accent-soft u-border-strong" : ""}`}
            style={settings.anonymous ? { background: "var(--u-accent-soft)", borderColor: "var(--u-border-strong)" } : {}}
          >
            <EyeOff size={13} />
            <span className="hidden sm:inline">{settings.anonymous ? "Anon on" : "Anon off"}</span>
          </button>
          <Link to="/bookmarks" data-testid={TID.navBookmarks} className="btn-cozy">
            <BookmarkCheck size={13} />
            <span className="hidden sm:inline">Vault</span>
          </Link>
          <button
            onClick={() => setOpenSettings(true)}
            data-testid={TID.settingsBtn}
            className="btn-cozy"
          >
            <Settings size={13} />
          </button>
        </nav>
      </div>
      <SettingsDrawer open={openSettings} onClose={() => setOpenSettings(false)} />
    </header>
  );
}
