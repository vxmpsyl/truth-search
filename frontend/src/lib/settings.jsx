import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "unearth-settings-v1";

const DEFAULTS = {
  theme: "midnight", // midnight | cream | paper
  density: "cozy", // cozy | compact
  fontSize: "medium", // small | medium | large
  showSynthesis: true,
  showFiltered: true,
  customBlocklist: [],
  enabledSources: ["duckduckgo", "wikipedia", "reddit", "hackernews", "arxiv", "archive", "lobsters", "stackexchange", "github"],
  filters: {
    hide_ads: true,
    hide_seo_farms: true,
    hide_mainstream: false,
    hide_paywalled: false,
    hide_ai_generated: false,
  },
  anonymous: false,
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch (e) {}
    return DEFAULTS;
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {}
    document.documentElement.setAttribute("data-theme", settings.theme);
    document.documentElement.setAttribute("data-density", settings.density);
    document.documentElement.setAttribute("data-font-size", settings.fontSize);
  }, [settings]);

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const updateFilter = (k, v) => setSettings((s) => ({ ...s, filters: { ...s.filters, [k]: v } }));
  const addBlockDomain = (d) => setSettings((s) => {
    const clean = d.toLowerCase().trim().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
    if (!clean || s.customBlocklist.includes(clean)) return s;
    return { ...s, customBlocklist: [...s.customBlocklist, clean] };
  });
  const removeBlockDomain = (d) => setSettings((s) => ({ ...s, customBlocklist: s.customBlocklist.filter((x) => x !== d) }));
  const toggleSource = (src) => setSettings((s) => ({
    ...s,
    enabledSources: s.enabledSources.includes(src)
      ? s.enabledSources.filter((x) => x !== src)
      : [...s.enabledSources, src],
  }));

  return (
    <SettingsContext.Provider value={{ settings, update, updateFilter, addBlockDomain, removeBlockDomain, toggleSource }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
