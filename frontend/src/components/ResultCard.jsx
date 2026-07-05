import React from "react";
import { ExternalLink, MessageSquare, Star, FileText, Archive, Newspaper, Code, GitBranch, Package } from "lucide-react";
import { TID } from "@/lib/testIds";

const sourceMeta = (s) => {
  const m = (s || "").toLowerCase();
  if (m.includes("reddit")) return { icon: MessageSquare, color: "#FF4500" };
  if (m.includes("hacker")) return { icon: Star, color: "#FF6600" };
  if (m.includes("arxiv")) return { icon: FileText, color: "#B31B1B" };
  if (m.includes("archive")) return { icon: Archive, color: "#2C6E49" };
  if (m.includes("wikipedia")) return { icon: FileText, color: "#3366CC" };
  if (m.includes("lobster")) return { icon: Package, color: "#AC130D" };
  if (m.includes("stack")) return { icon: Code, color: "#F48024" };
  if (m.includes("github")) return { icon: GitBranch, color: "#181717" };
  return { icon: Newspaper, color: "var(--u-muted)" };
};

export default function ResultCard({ item, index }) {
  const { icon: Icon, color } = sourceMeta(item.source);
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={TID.resultItem}
      className="card-cozy block p-5 fade-up group"
      style={{ animationDelay: `${Math.min(index * 20, 300)}ms` }}
    >
      <div className="flex items-center justify-between mb-2 gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[10px] u-muted tabular-nums flex-shrink-0">
            {String(index).padStart(2, "0")}
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
            style={{ background: "var(--u-accent-soft)", color: color }}
          >
            <Icon size={11} />
            {item.source}
          </span>
          {item.meta?.subreddit && (
            <span className="font-mono text-[10px] u-muted truncate">{item.meta.subreddit}</span>
          )}
          {item.meta?.points != null && (
            <span className="font-mono text-[10px] u-muted">▲ {item.meta.points}</span>
          )}
          {item.meta?.stars != null && (
            <span className="font-mono text-[10px] u-muted">★ {item.meta.stars}</span>
          )}
        </div>
        <ExternalLink size={13} className="u-muted flex-shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>

      <h3 className="font-serif-display text-lg leading-snug u-text mb-1.5">
        {item.title}
      </h3>
      <div className="font-mono text-[11px] u-muted mb-2 truncate">{item.domain}</div>
      <p className="text-sm u-muted leading-relaxed line-clamp-3" style={{ color: "var(--u-text)", opacity: 0.75 }}>
        {item.snippet}
      </p>
    </a>
  );
}
