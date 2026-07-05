"""Meta-search aggregator across privacy-focused/deep-web sources."""
import asyncio
import html
import re
import warnings
from typing import List, Dict, Any
from urllib.parse import quote_plus, urlparse, unquote

import httpx
from bs4 import BeautifulSoup, XMLParsedAsHTMLWarning

warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)


TIMEOUT = httpx.Timeout(10.0, connect=6.0)
BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
WIKI_UA = "UnearthSearch/1.0 (https://unearth.local; contact@unearth.local)"
REDDIT_UA = "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/121.0"


def _domain(url: str) -> str:
    try:
        return urlparse(url).netloc.replace("www.", "")
    except Exception:
        return ""


async def search_duckduckgo(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    try:
        r = await client.post(
            "https://html.duckduckgo.com/html/",
            data={"q": q, "b": ""},
            headers={"User-Agent": BROWSER_UA, "Referer": "https://html.duckduckgo.com/"},
        )
        soup = BeautifulSoup(r.text, "html.parser")
        results = []
        for res in soup.select("div.result")[:15]:
            a = res.select_one("a.result__a")
            snippet = res.select_one(".result__snippet")
            if not a:
                continue
            url = a.get("href", "")
            m = re.search(r"uddg=([^&]+)", url)
            if m:
                url = unquote(m.group(1))
            title = a.get_text(strip=True)
            desc = snippet.get_text(strip=True) if snippet else ""
            if url and title and url.startswith("http"):
                results.append({
                    "title": title,
                    "url": url,
                    "snippet": desc,
                    "source": "DuckDuckGo",
                    "domain": _domain(url),
                })
        return results
    except Exception:
        return []


async def search_wikipedia(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    try:
        r = await client.get(
            "https://en.wikipedia.org/w/api.php",
            params={
                "action": "query", "list": "search", "srsearch": q,
                "format": "json", "srlimit": 5,
            },
            headers={"User-Agent": WIKI_UA},
        )
        data = r.json()
        results = []
        for item in data.get("query", {}).get("search", []):
            title = item["title"]
            snippet = re.sub(r"<[^>]+>", "", item.get("snippet", ""))
            url = f"https://en.wikipedia.org/wiki/{quote_plus(title.replace(' ', '_'))}"
            results.append({
                "title": title,
                "url": url,
                "snippet": html.unescape(snippet),
                "source": "Wikipedia",
                "domain": "en.wikipedia.org",
            })
        return results
    except Exception:
        return []


async def search_reddit(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    """Reddit blocks JSON API for anon requests; RSS/Atom feed still works."""
    try:
        r = await client.get(
            "https://www.reddit.com/search.rss",
            params={"q": q, "limit": 10, "sort": "relevance"},
            headers={"User-Agent": REDDIT_UA},
        )
        soup = BeautifulSoup(r.text, "html.parser")
        results = []
        for entry in soup.find_all("entry")[:10]:
            title_el = entry.find("title")
            link_el = entry.find("link")
            content_el = entry.find("content")
            author_el = entry.find("author")
            category_el = entry.find("category")

            title = title_el.get_text(strip=True) if title_el else ""
            url = link_el.get("href") if link_el else ""
            raw_html = content_el.get_text() if content_el else ""
            text = re.sub(r"<[^>]+>", " ", raw_html)
            text = re.sub(r"\s+", " ", text).strip()[:280]
            subreddit = category_el.get("label", "") if category_el else ""
            author = author_el.find("name").get_text() if author_el and author_el.find("name") else ""

            if title and url:
                results.append({
                    "title": title,
                    "url": url,
                    "snippet": text or f"Reddit thread {subreddit} · posted by {author}",
                    "source": "Reddit",
                    "domain": "reddit.com",
                    "meta": {"subreddit": subreddit, "author": author},
                })
        return results
    except Exception:
        return []


async def search_hackernews(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    try:
        r = await client.get(
            "https://hn.algolia.com/api/v1/search",
            params={"query": q, "hitsPerPage": 10, "tags": "story"},
        )
        data = r.json()
        results = []
        for hit in data.get("hits", []):
            title = hit.get("title") or hit.get("story_title") or ""
            url = hit.get("url") or f"https://news.ycombinator.com/item?id={hit.get('objectID')}"
            snippet = (hit.get("story_text") or "")[:280]
            if not snippet:
                snippet = f"HN discussion — {hit.get('points', 0)} points, {hit.get('num_comments', 0)} comments."
            results.append({
                "title": title,
                "url": url,
                "snippet": re.sub(r"<[^>]+>", "", snippet),
                "source": "Hacker News",
                "domain": _domain(url) or "news.ycombinator.com",
                "meta": {"points": hit.get("points", 0), "comments": hit.get("num_comments", 0)},
            })
        return results
    except Exception:
        return []


async def search_arxiv(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    try:
        r = await client.get(
            "http://export.arxiv.org/api/query",
            params={"search_query": f"all:{q}", "max_results": 5},
        )
        soup = BeautifulSoup(r.text, "html.parser")
        results = []
        for entry in soup.find_all("entry"):
            t = entry.find("title")
            i = entry.find("id")
            s = entry.find("summary")
            title = t.get_text(strip=True) if t else ""
            url = i.get_text(strip=True) if i else ""
            summary = (s.get_text(strip=True) if s else "")[:320]
            if title and url:
                results.append({
                    "title": title,
                    "url": url,
                    "snippet": summary,
                    "source": "arXiv",
                    "domain": "arxiv.org",
                })
        return results
    except Exception:
        return []


async def search_archive(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    try:
        r = await client.get(
            "https://archive.org/advancedsearch.php",
            params={
                "q": q,
                "fl[]": ["identifier", "title", "description", "mediatype"],
                "rows": 6,
                "output": "json",
            },
        )
        data = r.json()
        results = []
        for doc in data.get("response", {}).get("docs", []):
            ident = doc.get("identifier")
            if not ident:
                continue
            title = doc.get("title", ident)
            if isinstance(title, list):
                title = title[0]
            desc = doc.get("description", "")
            if isinstance(desc, list):
                desc = " ".join(desc)
            results.append({
                "title": title,
                "url": f"https://archive.org/details/{ident}",
                "snippet": (desc or "")[:280],
                "source": "Archive.org",
                "domain": "archive.org",
                "meta": {"mediatype": doc.get("mediatype", "")},
            })
        return results
    except Exception:
        return []


async def search_mainstream(client: httpx.AsyncClient, q: str) -> List[Dict[str, Any]]:
    """Simulate mainstream engine: DDG top results + fake sponsored ad on top."""
    ddg = await search_duckduckgo(client, q)
    results = [{
        "title": f"Best {q.title()} Deals — Sponsored",
        "url": "https://sponsored.example.com/",
        "snippet": "Ad · Free shipping. Compare from top retailers. Limited time.",
        "source": "Sponsored",
        "domain": "sponsored.example.com",
        "is_ad": True,
    }]
    results += [{**r, "source": "Mainstream"} for r in ddg[:8]]
    return results


async def aggregate_search(q: str) -> Dict[str, Any]:
    async with httpx.AsyncClient(timeout=TIMEOUT, follow_redirects=True) as client:
        tasks = [
            search_duckduckgo(client, q),
            search_wikipedia(client, q),
            search_reddit(client, q),
            search_hackernews(client, q),
            search_arxiv(client, q),
            search_archive(client, q),
        ]
        ddg, wiki, reddit, hn, arxiv, archive = await asyncio.gather(*tasks)

    return {
        "all": ddg + wiki + reddit + hn + arxiv + archive,
        "by_source": {
            "duckduckgo": ddg, "wikipedia": wiki, "reddit": reddit,
            "hackernews": hn, "arxiv": arxiv, "archive": archive,
        },
    }
