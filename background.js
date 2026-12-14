// Fetches anny.co availability for the content script.
// Content scripts can't read cross-origin responses from b.anny.co themselves;
// the service worker can, thanks to the host permission in manifest.json.
const ANNY_PREFIX = 'https://b.anny.co/api/v1/';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'rcc-anny-fetch') return false;
  if (typeof msg.url !== 'string' || !msg.url.startsWith(ANNY_PREFIX)) {
    sendResponse({ ok: false, error: 'URL not allowed' });
    return false;
  }
  fetch(msg.url, { headers: { Accept: 'application/vnd.api+json' }, credentials: 'omit' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(
      (data) => sendResponse({ ok: true, data }),
      (e) => sendResponse({ ok: false, error: String(e) })
    );
  return true; // async response
});
