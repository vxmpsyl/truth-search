"""Filters for ads, SEO farms, paywalled sites, mainstream media, AI-generated content."""
from typing import List, Dict, Any


AD_NETWORKS = {
    "doubleclick.net", "googlesyndication.com", "googleadservices.com",
    "adnxs.com", "taboola.com", "outbrain.com", "criteo.com", "adroll.com",
    "sponsored.example.com", "amazon-adsystem.com",
}

SEO_FARMS = {
    "quora.com", "answers.com", "wikihow.com", "ehow.com", "buzzfeed.com",
    "ranker.com", "listverse.com", "brainly.com", "chegg.com", "coursehero.com",
    "prnewswire.com", "businesswire.com", "yahoo.com", "aol.com",
}

MAINSTREAM_MEDIA = {
    "nytimes.com", "cnn.com", "foxnews.com", "wsj.com", "washingtonpost.com",
    "bbc.com", "bbc.co.uk", "theguardian.com", "reuters.com", "bloomberg.com",
    "forbes.com", "usatoday.com", "nbcnews.com", "cbsnews.com", "abcnews.go.com",
    "msnbc.com", "huffpost.com", "vox.com", "politico.com", "time.com",
    "newsweek.com", "economist.com",
}

PAYWALLED = {
    "nytimes.com", "wsj.com", "ft.com", "economist.com", "bloomberg.com",
    "washingtonpost.com", "newyorker.com", "wired.com", "medium.com",
    "theatlantic.com", "harpers.org",
}

AI_GENERATED_LIKELY = {
    "aicontentfy.com", "cms.gov", "contentbot.ai", "articleforge.com",
    "copy.ai", "jasper.ai", "writesonic.com",
}


def apply_filters(results: List[Dict[str, Any]], toggles: Dict[str, bool], custom_blocklist: List[str] = None) -> Dict[str, Any]:
    """Return {kept, filtered, filter_stats}."""
    kept = []
    filtered = []
    stats = {"ads": 0, "seo_farms": 0, "mainstream": 0, "paywalled": 0, "ai_generated": 0, "custom": 0}
    custom = {d.lower().strip().replace("www.", "") for d in (custom_blocklist or []) if d.strip()}

    for r in results:
        domain = (r.get("domain") or "").lower()
        reason = None

        if custom and any(domain == c or domain.endswith("." + c) for c in custom):
            reason = "custom"
            stats["custom"] += 1
        if not reason and toggles.get("hide_ads", True):
            if r.get("is_ad") or domain in AD_NETWORKS:
                reason = "ads"
                stats["ads"] += 1
        if not reason and toggles.get("hide_seo_farms", True):
            if domain in SEO_FARMS:
                reason = "seo_farms"
                stats["seo_farms"] += 1
        if not reason and toggles.get("hide_mainstream", False):
            if domain in MAINSTREAM_MEDIA:
                reason = "mainstream"
                stats["mainstream"] += 1
        if not reason and toggles.get("hide_paywalled", False):
            if domain in PAYWALLED:
                reason = "paywalled"
                stats["paywalled"] += 1
        if not reason and toggles.get("hide_ai_generated", False):
            if domain in AI_GENERATED_LIKELY:
                reason = "ai_generated"
                stats["ai_generated"] += 1

        if reason:
            r2 = {**r, "filter_reason": reason}
            filtered.append(r2)
        else:
            kept.append(r)

    return {"kept": kept, "filtered": filtered, "stats": stats}
