# Archive — approaches that failed

Do not use these for Music Assistant.

| Attempt | Why it failed |
|---------|----------------|
| Bookmarklets / `document.cookie` | Page scripts cannot read the real request Cookie header or most HttpOnly cookies. |
| Cookie-jar rebuild (`chrome.cookies.getAll`) | Rebuilt and reordered the jar; missing cookies like `YSC` and not the live request header. |

The working approach is the extension in `../../extension/`, which captures the Cookie header from real YouTube Music requests.
