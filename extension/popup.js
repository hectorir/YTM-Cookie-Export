const banner = document.getElementById("banner");
const emptyEl = document.getElementById("empty");
const readyEl = document.getElementById("ready");
const out = document.getElementById("out");
const meta = document.getElementById("meta");
const checks = document.getElementById("checks");
const copyBtn = document.getElementById("copy");

function showBanner(kind, text) {
  banner.className = "banner banner-" + kind;
  banner.textContent = text;
}

function ageLabel(ts) {
  if (!ts) return "";
  const sec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (sec < 10) return "just now";
  if (sec < 60) return sec + "s ago";
  if (sec < 3600) return Math.round(sec / 60) + "m ago";
  return Math.round(sec / 3600) + "h ago";
}

function chip(label, ok) {
  const span = document.createElement("span");
  span.className = "chip " + (ok ? "chip-ok" : "chip-bad");
  span.textContent = label;
  return span;
}

function renderChecks(rec) {
  checks.replaceChildren();
  const items = [
    {
      ok: rec.startsWithYsc || rec.hasYsc,
      label: rec.startsWithYsc ? "Starts with YSC" : rec.hasYsc ? "Has YSC" : "Missing YSC",
    },
    {
      ok: !!(rec.hasSecure3 || rec.hasSapisid),
      label: rec.hasSecure3
        ? "Auth (__Secure-3PAPISID)"
        : rec.hasSapisid
          ? "Auth (SAPISID)"
          : "Missing auth cookie",
    },
    {
      ok: !!rec.hasLogin,
      label: rec.hasLogin ? "LOGIN_INFO" : "No LOGIN_INFO",
    },
  ];
  for (const item of items) checks.appendChild(chip(item.label, item.ok));
}

async function getRecord() {
  try {
    const res = await chrome.runtime.sendMessage({ type: "getCapture" });
    if (res?.record) return res.record;
  } catch {
    /* service worker waking */
  }
  const sess = await chrome.storage.session.get("lastRequestCookie");
  if (sess.lastRequestCookie) return sess.lastRequestCookie;
  const loc = await chrome.storage.local.get("lastRequestCookie");
  return loc.lastRequestCookie || null;
}

function setEmpty(message, kind = "warn") {
  emptyEl.classList.remove("hidden");
  readyEl.classList.add("hidden");
  out.value = "";
  showBanner(kind, message);
}

function setReady(rec) {
  emptyEl.classList.add("hidden");
  readyEl.classList.remove("hidden");
  out.value = rec.cookie;

  const when = ageLabel(rec.capturedAt);
  const kind = rec.isBrowse ? "browse request" : "YouTube Music request";
  meta.textContent = `Captured ${when} from a ${kind} · ${rec.length || rec.cookie.length} characters`;

  renderChecks(rec);

  const authOk = rec.hasSecure3 || rec.hasSapisid;
  const yscOk = rec.startsWithYsc || rec.hasYsc;

  if (authOk && yscOk) {
    showBanner("ok", "Cookie ready. Copy and paste it into Music Assistant.");
  } else if (authOk) {
    showBanner(
      "warn",
      "Cookie captured, but YSC is missing. Open a library playlist, then Refresh."
    );
  } else if (yscOk) {
    showBanner(
      "warn",
      "Cookie captured, but sign-in markers are missing. Sign in on YouTube Music, then try again."
    );
  } else {
    showBanner(
      "err",
      "This capture looks incomplete. Sign in, open a library playlist, then Refresh."
    );
  }
}

async function load() {
  showBanner("idle", "Checking for a captured cookie…");
  try {
    const rec = await getRecord();
    if (!rec?.cookie) {
      setEmpty("No cookie yet. Browse YouTube Music first, then come back.");
      return;
    }
    setReady(rec);
  } catch (err) {
    setEmpty("Something went wrong: " + (err?.message || String(err)), "err");
  }
}

async function copyCookie() {
  const text = out.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const prev = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    showBanner("ok", "Copied. Paste it into Music Assistant’s Login Cookie field.");
    setTimeout(() => {
      copyBtn.textContent = prev;
    }, 1600);
  } catch {
    out.focus();
    out.select();
    showBanner("warn", "Select the text and press ⌘C / Ctrl+C to copy.");
  }
}

async function clearCapture() {
  try {
    await chrome.runtime.sendMessage({ type: "clearCapture" });
  } catch {
    await chrome.storage.session.remove("lastRequestCookie");
    await chrome.storage.local.remove("lastRequestCookie");
  }
  await load();
}

document.getElementById("copy").addEventListener("click", copyCookie);
document.getElementById("refresh").addEventListener("click", load);
document.getElementById("refreshEmpty").addEventListener("click", load);
document.getElementById("clear").addEventListener("click", clearCapture);
document.getElementById("openYtm").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://music.youtube.com/library" });
});

load();
