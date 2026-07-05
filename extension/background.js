const BASE = "https://truth-search-engine-16.preview.emergentagent.com";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "unearth-search",
    title: "Search '%s' on Unearth",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "unearth-search" && info.selectionText) {
    chrome.tabs.create({ url: `${BASE}/search?q=${encodeURIComponent(info.selectionText)}` });
  }
});
