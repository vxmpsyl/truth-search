import React, { useState } from "react";
import { X, Palette, Rows, Type, ShieldOff, Layers, Eye, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/lib/settings";
import { TID } from "@/lib/testIds";

const ALL_SOURCES = [
  { key: "duckduckgo", label: "DuckDuckGo" },
  { key: "wikipedia", label: "Wikipedia" },
  { key: "reddit", label: "Reddit (RSS)" },
  { key: "hackernews", label: "Hacker News" },
  { key: "arxiv", label: "arXiv" },
  { key: "archive", label: "Archive.org" },
  { key: "lobsters", label: "Lobsters" },
  { key: "stackexchange", label: "Stack Overflow" },
  { key: "github", label: "GitHub" },
];

export default function SettingsDrawer({ open, onClose }) {
  const { settings, update, addBlockDomain, removeBlockDomain, toggleSource } = useSettings();
  const [domainInput, setDomainInput] = useState("");

  if (!open) return null;

  const addDomain = (e) => {
    e?.preventDefault();
    if (!domainInput.trim()) return;
    addBlockDomain(domainInput);
    setDomainInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <aside
        data-testid={TID.settingsDrawer}
        onClick={(e) => e.stopPropagation()}
        className="relative u-surface u-text w-[92%] max-w-md h-full overflow-y-auto border-l u-border shadow-2xl fade-up flex flex-col"
        style={{ borderTopLeftRadius: "var(--u-radius)", borderBottomLeftRadius: "var(--u-radius)" }}
      >
        <div className="u-surface border-b u-border px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest u-muted">Preferences</div>
            <h2 className="font-serif-display text-2xl">Make it yours</h2>
          </div>
          <button onClick={onClose} className="btn-cozy !p-2" aria-label="close"><X size={16} /></button>
        </div>

        <div className="p-6 space-y-8">
          {/* Theme */}
          <Section icon={Palette} title="Theme">
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: "midnight", label: "Midnight", tid: TID.themeMidnight, sw: ["#0F1013", "#C8B994"] },
                { k: "cream", label: "Cream", tid: TID.themeCream, sw: ["#FBF7F0", "#C2410C"] },
                { k: "paper", label: "Paper", tid: TID.themePaper, sw: ["#F7F7F5", "#1E1E1E"] },
              ].map((t) => (
                <button
                  key={t.k}
                  onClick={() => update({ theme: t.k })}
                  data-testid={t.tid}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    settings.theme === t.k ? "u-border-strong" : "u-border hover:u-border-strong"
                  }`}
                  style={{ borderColor: settings.theme === t.k ? "var(--u-border-strong)" : "var(--u-border)" }}
                >
                  <div className="flex gap-1 mb-2">
                    <div className="w-4 h-4 rounded-full" style={{ background: t.sw[0], border: "1px solid var(--u-border)" }} />
                    <div className="w-4 h-4 rounded-full" style={{ background: t.sw[1] }} />
                  </div>
                  <div className="text-xs font-medium">{t.label}</div>
                </button>
              ))}
            </div>
          </Section>

          {/* Density */}
          <Section icon={Rows} title="Density">
            <div className="flex gap-2">
              {[
                { k: "cozy", tid: TID.densityCozy },
                { k: "compact", tid: TID.densityCompact },
              ].map((d) => (
                <button
                  key={d.k}
                  onClick={() => update({ density: d.k })}
                  data-testid={d.tid}
                  className={`chip ${settings.density === d.k ? "chip-active" : ""}`}
                >
                  {d.k}
                </button>
              ))}
            </div>
          </Section>

          {/* Font size */}
          <Section icon={Type} title="Text size">
            <div className="flex gap-2">
              {[
                { k: "small", tid: TID.fontSmall },
                { k: "medium", tid: TID.fontMedium },
                { k: "large", tid: TID.fontLarge },
              ].map((f) => (
                <button
                  key={f.k}
                  onClick={() => update({ fontSize: f.k })}
                  data-testid={f.tid}
                  className={`chip ${settings.fontSize === f.k ? "chip-active" : ""}`}
                >
                  {f.k}
                </button>
              ))}
            </div>
          </Section>

          {/* Custom blocklist */}
          <Section icon={ShieldOff} title="Your blocklist">
            <p className="text-xs u-muted mb-3">Domains you never want to see. Applies on top of built-in filters.</p>
            <form onSubmit={addDomain} className="flex gap-2 mb-3">
              <input
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="e.g. spammysite.com"
                data-testid={TID.blocklistInput}
                className="flex-1 rounded-full border u-border px-4 py-2 text-sm outline-none u-surface focus:u-border-strong"
                style={{ borderColor: "var(--u-border)" }}
              />
              <button type="submit" data-testid={TID.blocklistAdd} className="btn-cozy btn-primary">
                <Plus size={14} /> Add
              </button>
            </form>
            <div className="space-y-1.5">
              {settings.customBlocklist.length === 0 && (
                <div className="text-xs u-muted italic">No custom blocks yet.</div>
              )}
              {settings.customBlocklist.map((d) => (
                <div
                  key={d}
                  data-testid={TID.blocklistItem}
                  className="flex items-center justify-between rounded-lg u-surface-2 px-3 py-2"
                >
                  <span className="font-mono text-xs">{d}</span>
                  <button
                    onClick={() => removeBlockDomain(d)}
                    data-testid={TID.blocklistRemove}
                    className="u-muted hover:text-[color:var(--u-danger)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </Section>

          {/* Enabled sources */}
          <Section icon={Layers} title="Sources">
            <p className="text-xs u-muted mb-3">Toggle which corners of the internet Unearth queries.</p>
            <div className="space-y-2">
              {ALL_SOURCES.map((s) => (
                <label key={s.key} className="flex items-center justify-between rounded-lg u-surface-2 px-3 py-2 cursor-pointer">
                  <span className="text-sm">{s.label}</span>
                  <Switch
                    checked={settings.enabledSources.includes(s.key)}
                    onCheckedChange={() => toggleSource(s.key)}
                    data-testid={`${TID.sourceToggle}-${s.key}`}
                  />
                </label>
              ))}
            </div>
          </Section>

          {/* Panels */}
          <Section icon={Eye} title="Panels">
            <label className="flex items-center justify-between rounded-lg u-surface-2 px-3 py-2 cursor-pointer mb-2">
              <span className="text-sm">Show AI Synthesis</span>
              <Switch
                checked={settings.showSynthesis}
                onCheckedChange={(v) => update({ showSynthesis: v })}
                data-testid={TID.showSynthesisToggle}
              />
            </label>
            <label className="flex items-center justify-between rounded-lg u-surface-2 px-3 py-2 cursor-pointer">
              <span className="text-sm">Show Transparency panel</span>
              <Switch
                checked={settings.showFiltered}
                onCheckedChange={(v) => update({ showFiltered: v })}
                data-testid={TID.showFilteredToggle}
              />
            </label>
          </Section>
        </div>
      </aside>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className="u-accent" />
        <h3 className="font-serif-display text-lg">{title}</h3>
      </div>
      {children}
    </section>
  );
}
