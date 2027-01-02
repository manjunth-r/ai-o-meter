/**
 * AI-o-Meter Service Worker (Background Script)
 * Manages tab score caching and toolbar badge updates.
 */

// Colors for badges matching the design system
const BADGE_COLORS = {
  human: '#256747',  // Green
  mixed: '#875719',  // Amber
  robot: '#AC331D'   // Coral/Red
};

// Keep async badge and storage writes in scan order for each tab.
const pending = new Map();
// A popup has no sender.tab. Only accept its most recent fallback before
// navigation or a newer content scan invalidates it, even on same-URL reloads.
const fallbackScans = new Map();
function updateTab(tabId, result) {
  fallbackScans.delete(tabId);
  const next = (pending.get(tabId) || Promise.resolve()).then(async () => {
    if (!result || result.wordCount < 20) {
      await Promise.all([
        chrome.storage.session.remove(`tab_${tabId}`),
        chrome.action.setBadgeText({ tabId, text: '' })
      ]);
      return;
    }
    await chrome.storage.session.set({ [`tab_${tabId}`]: result });
    await chrome.action.setBadgeText({ tabId, text: String(result.score) });
    await chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLORS[result.category] || '#777777' });
    await chrome.action.setBadgeTextColor({ tabId, color: '#FFFFFF' });
  }).catch(err => console.error('Error updating badge:', err)).finally(() => {
    if (pending.get(tabId) === next) pending.delete(tabId);
  });
  pending.set(tabId, next);
  return next;
}

chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.status === 'loading' || change.url) updateTab(tabId, null);
  if (change.url) {
    chrome.tabs.sendMessage(tabId, { type: 'RESCAN_PAGE', url: change.url }).catch(() => {});
  }
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'BEGIN_FALLBACK' && !sender.tab) {
    fallbackScans.set(message.tabId, message.scanId);
    sendResponse({ success: true });
    return;
  }

  if (message.type === 'PAGE_ANALYZED') {
    const tabId = sender.tab ? sender.tab.id : message.tabId;
    const { result } = message;

    if (tabId == null || (sender.documentLifecycle && sender.documentLifecycle !== 'active') ||
        (sender.url && sender.tab?.url && sender.url !== sender.tab.url)) return;
    if (!sender.tab && (!message.scanId || fallbackScans.get(tabId) !== message.scanId)) {
      sendResponse({ success: false });
      return;
    }
    updateTab(tabId, result).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.type === 'GET_TAB_SCORE') {
    (async () => {
      try {
        await pending.get(message.tabId);
        const key = `tab_${message.tabId}`;
        const stored = await chrome.storage.session.get(key);
        sendResponse({ result: stored[key] || null });
      } catch (err) {
        sendResponse({ result: null, error: err.message });
      }
    })();
    return true;
  }
});

// Clean up stored tab data when tab is closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  fallbackScans.delete(tabId);
  try {
    await pending.get(tabId);
    await chrome.storage.session.remove(`tab_${tabId}`);
  } catch (e) {
    // Ignore cleanup errors
  }
});
