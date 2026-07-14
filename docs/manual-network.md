# Copy the cookie by hand (no extension)

Same result as the extension. Use this if you prefer DevTools.

1. Prefer an **incognito** window (cookies last longer for this use).
2. Open [music.youtube.com](https://music.youtube.com) and sign in.
3. Open DevTools → **Network**.
4. Filter: `browse`
5. Open a **library playlist** (reload if the list is empty).
6. Click a `browse` request.
7. **Headers** → scroll to **Request Headers** (not Response Headers).
8. Find **Cookie** and copy the full value.
9. Paste into Music Assistant → **Login Cookie**.

**Do not** copy Response Headers → Set-Cookie.

Before saving in Music Assistant, check that the string includes `__Secure-3PAPISID=`.
