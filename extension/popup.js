const BASE = "https://truth-search-engine-16.preview.emergentagent.com";
document.getElementById("f").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = document.getElementById("q").value.trim();
  if (!q) return;
  chrome.tabs.create({ url: `${BASE}/search?q=${encodeURIComponent(q)}` });
  window.close();
});
