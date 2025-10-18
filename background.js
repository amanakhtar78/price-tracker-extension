import { getPriceComparisonPerplexity } from "./scripts/priceAI.js";
import { API_KEY } from "./const.js";
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "comparePrices",
    title: "Compare Prices with AI",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "comparePrices" && info.selectionText) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (selectedText) => {
        window.postMessage(
          { type: "showPriceComparison", productName: selectedText },
          "*"
        );
      },
      args: [info.selectionText],
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPriceData") {
    (async () => {
      try {
        const apiKey = `${API_KEY}`;
        const data = await getPriceComparisonPerplexity(
          request.productName,
          apiKey
        );
        sendResponse({ data });
      } catch (e) {
        console.error(e);
        sendResponse({ error: e.message });
      }
    })();
    return true; // keep async channel open
  }
});
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "openPopup") {
    chrome.windows.create({
      url:
        chrome.runtime.getURL("popup/popup.html") +
        `?product=${encodeURIComponent(request.productName)}`,
      type: "popup",
      width: 320,
      height: 500,
    });
  }
});
