/**
 * Saves the Cookie request header from YouTube Music API calls.
 * Same value as DevTools → Network → Request Headers → Cookie.
 */

const STORAGE_KEY = "lastRequestCookie";

function isMusicYoutubeApi(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)music\.youtube\.com$/i.test(u.hostname)) return false;
    return u.pathname.includes("/youtubei/v1/");
  } catch {
    return false;
  }
}

function isBrowse(url) {
  try {
    return new URL(url).pathname.includes("/youtubei/v1/browse");
  } catch {
    return false;
  }
}

function summarize(cookie) {
  return {
    startsWithYsc: cookie.startsWith("YSC="),
    hasYsc: /(?:^|;\s*)YSC=/.test(cookie),
    hasSecure3: /(?:^|;\s*)__Secure-3PAPISID=/.test(cookie),
    hasSapisid: /(?:^|;\s*)SAPISID=/.test(cookie),
    hasLogin: /(?:^|;\s*)LOGIN_INFO=/.test(cookie),
    length: cookie.length,
  };
}

async function saveCapture(details, cookie) {
  const record = {
    cookie,
    url: details.url,
    method: details.method,
    capturedAt: Date.now(),
    isBrowse: isBrowse(details.url),
    ...summarize(cookie),
  };

  const prev = (await chrome.storage.session.get(STORAGE_KEY))[STORAGE_KEY];
  // Prefer browse captures over other API calls
  if (prev && prev.isBrowse && !record.isBrowse) return;

  await chrome.storage.session.set({ [STORAGE_KEY]: record });
  await chrome.storage.local.set({ [STORAGE_KEY]: record });
}

chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    if (details.method === "OPTIONS") return;
    if (!isMusicYoutubeApi(details.url)) return;

    const headers = details.requestHeaders || [];
    const cookieHeader = headers.find(
      (h) => h.name && h.name.toLowerCase() === "cookie"
    );
    if (!cookieHeader?.value) return;

    saveCapture(details, cookieHeader.value).catch((err) => {
      console.error("YTM Cookie: save failed", err);
    });
  },
  { urls: ["*://music.youtube.com/*", "*://*.music.youtube.com/*"] },
  ["requestHeaders", "extraHeaders"]
);

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "clearCapture") {
    Promise.all([
      chrome.storage.session.remove(STORAGE_KEY),
      chrome.storage.local.remove(STORAGE_KEY),
    ]).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg?.type === "getCapture") {
    chrome.storage.session.get(STORAGE_KEY).then(async (sess) => {
      let rec = sess[STORAGE_KEY];
      if (!rec) {
        const loc = await chrome.storage.local.get(STORAGE_KEY);
        rec = loc[STORAGE_KEY];
      }
      sendResponse({ record: rec || null });
    });
    return true;
  }
});
