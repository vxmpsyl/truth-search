from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone

from search_sources import aggregate_search, search_mainstream
from filters import apply_filters


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI(title="Unearth Search API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class FilterToggles(BaseModel):
    hide_ads: bool = True
    hide_seo_farms: bool = True
    hide_mainstream: bool = False
    hide_paywalled: bool = False
    hide_ai_generated: bool = False


class SearchRequest(BaseModel):
    query: str
    filters: FilterToggles = Field(default_factory=FilterToggles)
    anonymous: bool = False
    custom_blocklist: List[str] = Field(default_factory=list)
    enabled_sources: Optional[List[str]] = None


class SynthRequest(BaseModel):
    query: str
    snippets: List[Dict[str, Any]]


class Bookmark(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    query: str
    filters: Dict[str, bool] = Field(default_factory=dict)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    note: Optional[str] = None


class BookmarkCreate(BaseModel):
    query: str
    filters: Dict[str, bool] = Field(default_factory=dict)
    note: Optional[str] = None


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"service": "Unearth Search", "version": "1.0"}


@api_router.post("/search")
async def search(req: SearchRequest):
    if not req.query.strip():
        raise HTTPException(400, "query required")

    agg = await aggregate_search(req.query, req.enabled_sources)
    filtered = apply_filters(agg["all"], req.filters.model_dump(), req.custom_blocklist)

    # Log query only if not anonymous
    if not req.anonymous:
        try:
            await db.query_logs.insert_one({
                "id": str(uuid.uuid4()),
                "query": req.query,
                "filters": req.filters.model_dump(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "result_count": len(filtered["kept"]),
            })
        except Exception as e:
            logger.warning(f"log fail: {e}")

    return {
        "query": req.query,
        "results": filtered["kept"],
        "filtered_out": filtered["filtered"],
        "filter_stats": filtered["stats"],
        "by_source": agg["by_source"],
        "total_kept": len(filtered["kept"]),
        "total_filtered": len(filtered["filtered"]),
    }


@api_router.post("/compare")
async def compare(req: SearchRequest):
    """Returns mainstream (unfiltered, with ads) vs. filtered results side-by-side."""
    import httpx
    from search_sources import TIMEOUT
    async with httpx.AsyncClient(timeout=TIMEOUT, follow_redirects=True) as c:
        mainstream = await search_mainstream(c, req.query)

    agg = await aggregate_search(req.query, req.enabled_sources)
    filtered = apply_filters(agg["all"], req.filters.model_dump(), req.custom_blocklist)

    return {
        "query": req.query,
        "mainstream": mainstream,
        "unearth": filtered["kept"],
        "filter_stats": filtered["stats"],
    }


@api_router.post("/synthesize")
async def synthesize(req: SynthRequest):
    """Stream Claude Sonnet 4.6 synthesis of results as SSE."""
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    context_lines = []
    for i, s in enumerate(req.snippets[:12], 1):
        context_lines.append(f"[{i}] {s.get('source', '?')} — {s.get('title', '')}\nURL: {s.get('url', '')}\n{s.get('snippet', '')}\n")
    context = "\n".join(context_lines)

    system = (
        "You are Unearth, an uncensored research synthesizer. Given raw search results from "
        "privacy-focused and alternative sources (Reddit, Hacker News, arXiv, Archive.org, "
        "Wikipedia, DuckDuckGo), synthesize a concise, unbiased summary that surfaces the "
        "*deep, buried perspectives* mainstream engines suppress. Cite sources as [1], [2], etc. "
        "Highlight contradictions between mainstream framing and alternative sources. Be direct, "
        "no hedging. 4-6 short paragraphs max."
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"synth-{uuid.uuid4()}",
        system_message=system,
    ).with_model("anthropic", "claude-sonnet-4-6")

    user_msg = UserMessage(text=f"Query: {req.query}\n\nSources:\n{context}\n\nSynthesize the deep, alternative view.")

    async def event_gen():
        try:
            async for ev in chat.stream_message(user_msg):
                if isinstance(ev, TextDelta):
                    # SSE format
                    data = ev.content.replace("\n", "\\n")
                    yield f"data: {data}\n\n"
                elif isinstance(ev, StreamDone):
                    yield "data: [DONE]\n\n"
                    break
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


# ---------- Bookmarks ----------
@api_router.post("/bookmarks", response_model=Bookmark)
async def create_bookmark(b: BookmarkCreate):
    bm = Bookmark(**b.model_dump())
    await db.bookmarks.insert_one(bm.model_dump())
    return bm


@api_router.get("/bookmarks", response_model=List[Bookmark])
async def list_bookmarks():
    docs = await db.bookmarks.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api_router.delete("/bookmarks/{bid}")
async def delete_bookmark(bid: str):
    r = await db.bookmarks.delete_one({"id": bid})
    return {"deleted": r.deleted_count}


@api_router.get("/trending")
async def trending():
    """Recent non-anonymous queries (aggregated)."""
    pipeline = [
        {"$group": {"_id": "$query", "count": {"$sum": 1}, "last": {"$max": "$timestamp"}}},
        {"$sort": {"count": -1, "last": -1}},
        {"$limit": 10},
    ]
    docs = await db.query_logs.aggregate(pipeline).to_list(10)
    return [{"query": d["_id"], "count": d["count"]} for d in docs]


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
