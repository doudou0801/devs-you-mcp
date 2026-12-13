chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'search-devs-you',
    title: 'Search "%s" benchmarks & reviews on devs.you',
    contexts: ['selection']
  });
  chrome.contextMenus.create({
    id: 'lookup-apis-you',
    title: 'Check "%s" live LLM API pricing on apis.you',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  const q = (info.selectionText || '').trim().slice(0, 80);
  if (!q) return;
  if (info.menuItemId === 'search-devs-you') {
    chrome.tabs.create({ url: `https://devs.you/search?q=${encodeURIComponent(q)}` });
  } else if (info.menuItemId === 'lookup-apis-you') {
    chrome.tabs.create({ url: `https://apis.you/?q=${encodeURIComponent(q)}` });
  }
});
