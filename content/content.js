/**
 * AI-o-Meter Content Script
 * Automatically analyzes webpage content on load and responds to popup queries.
 */

(() => {
  let cachedResult = null;
  let cachedUrl;
  let scanTimeout = null;

  function runAnalysis() {
    try {
      const pageData = extractPageContent(document);
      const result = analyzeText(pageData.text, pageData.domain);
      result.pageTitle = pageData.title;
      cachedResult = result.wordCount >= 20 ? result : null;
      cachedUrl = location.href;

      // Notify background service worker to update badge
      chrome.runtime.sendMessage({
        type: 'PAGE_ANALYZED',
        result
      }).catch(() => {
        // Background worker might be inactive, ignore
      });

      return result;
    } catch (err) {
      cachedResult = null;
      chrome.runtime.sendMessage({ type: 'PAGE_ANALYZED', result: null }).catch(() => {});
      console.error('AI-o-Meter scan error:', err);
      return null;
    }
  }

  // Initial scan after DOM is ready
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(runAnalysis, 300);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(runAnalysis, 300);
    });
  }

  // A restored document may retain its old content-script cache.
  window.addEventListener('pageshow', event => {
    if (event.persisted) runAnalysis();
  });

  // Listen for messages from popup or background
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_PAGE_ANALYSIS') {
      const result = (cachedUrl === location.href && cachedResult) || runAnalysis();
      sendResponse({ result });
      return false;
    }

    if (request.type === 'RESCAN_PAGE') {
      if (request.url && request.url !== location.href) return false;
      const result = runAnalysis();
      sendResponse({ result });
      return false;
    }
  });

  // Observe significant DOM changes with debounce for SPAs
  const observer = new MutationObserver(() => {
    cachedResult = null;
    if (scanTimeout) clearTimeout(scanTimeout);
    scanTimeout = setTimeout(() => {
      runAnalysis();
    }, 1500);
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }
})();
