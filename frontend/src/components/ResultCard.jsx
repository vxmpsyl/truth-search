import React from "react";
import { ExternalLink, MessageSquare, Star, FileText, Archive, Newspaper } from "lucide-react";
import { TID } from "@/lib/testIds";

const sourceIcon = (s) => {
  const m = (s || "").toLowerCase();
  if (m.includes("reddit")) return <MessageSquare size={12} />;
  if (m.includes("hacker")) return <Star size={12} />;
  if (m.includes("arxiv")) return <FileText size={12} />;
  if (m.includes("archive")) return <Archive size={12} />;
  if (m.includes("wikipedia")) return <FileText size={12} />;
  return <Newspaper size={12} />;
};

export default function ResultCard({ item, index }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={TID.resultItem}
      className="result-hover block border border-neutral-200 bg-white p-5"
    >
      <div className="flex items-center justify-between mb-2 gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-neutral-400 tabular-nums">
            {String(index).padStart(2, "0")}
          </span>
          <span className="inline-flex items-center gap-1.5 border border-black px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest">
            {sourceIcon(item.source)}
            {item.source}
          </span>
          {item.meta?.subreddit && (
            <span className="font-mono text-[10px] text-neutral-500 uppercase">
              {item.meta.subreddit}
            </span>
          )}
          {item.meta?.points != null && (
            <span className="font-mono text-[10px] text-neutral-500">
              ▲ {item.meta.points}
            </span>
          )}
        </div>
        <ExternalLink size={12} className="text-neutral-400 flex-shrink-0" />
      </div>

      <h3 className="font-display font-normal text-lg leading-snug text-black mb-1.5 tracking-tight">
        {item.title}
      </h3>
      <div className="font-mono text-[11px] text-neutral-500 mb-2 truncate">
        {item.domain}
      </div>
      <p className="text-sm text-neutral-700 leading-relaxed line-clamp-3">
        {item.snippet}
      </p>
    </a>
  );
}
