import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export async function runSearch(query, filters, anonymous, customBlocklist, enabledSources) {
  const { data } = await api.post("/search", { query, filters, anonymous, custom_blocklist: customBlocklist || [], enabled_sources: enabledSources || null });
  return data;
}

export async function runCompare(query, filters, customBlocklist, enabledSources) {
  const { data } = await api.post("/compare", { query, filters, custom_blocklist: customBlocklist || [], enabled_sources: enabledSources || null });
  return data;
}

export async function saveBookmark(payload) {
  const { data } = await api.post("/bookmarks", payload);
  return data;
}

export async function listBookmarks() {
  const { data } = await api.get("/bookmarks");
  return data;
}

export async function deleteBookmark(id) {
  await api.delete(`/bookmarks/${id}`);
}

export async function fetchTrending() {
  const { data } = await api.get("/trending");
  return data;
}

// Stream synthesis via fetch + SSE parser
export async function streamSynthesis(query, snippets, onDelta, onDone, onError) {
  try {
    const resp = await fetch(`${API}/synthesize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, snippets }),
    });
    if (!resp.body) throw new Error("no stream");
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const payload = line.slice(6);
          if (payload === "[DONE]") { onDone?.(); return; }
          if (payload.startsWith("[ERROR]")) { onError?.(payload); return; }
          onDelta?.(payload.replace(/\\n/g, "\n"));
        }
      }
    }
    onDone?.();
  } catch (e) {
    onError?.(e.message);
  }
}
