# YTM Cookie for Music Assistant

Copy the **YouTube Music login cookie** that [Music Assistant](https://www.music-assistant.io/music-providers/youtube-music/) needs.

The extension captures the real **Request Headers → Cookie** value from YouTube Music network traffic (the same line as in Chrome DevTools). That is what Music Assistant’s **Login Cookie** field expects.

## Install (developer / sideload)

1. Open Chrome or Edge → `chrome://extensions` (or `edge://extensions`)
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select the `extension` folder in this project
5. Pin the extension if you like

## Use

1. Open [music.youtube.com](https://music.youtube.com) and sign in  
2. Open a **library playlist** (this triggers the right request)  
3. Click the extension icon  
4. Click **Copy cookie**  
5. In Music Assistant: **Settings → Music sources → YouTube Music → Login Cookie** → paste → save  

Cookies expire. If Music Assistant shows `401 Unauthorized`, capture a fresh cookie the same way.

## Privacy

- The cookie never leaves your browser unless **you** copy and paste it  
- The extension only watches `music.youtube.com` requests  
- Treat the cookie like a password  

## Project layout

| Path | Purpose |
|------|---------|
| [`extension/`](extension/) | Chrome extension (load this folder) |
| [`docs/manual-network.md`](docs/manual-network.md) | Fallback: copy the cookie from DevTools by hand |
| [`archive/`](archive/) | Old experiments that did not work |

## Manual fallback

If you prefer not to use the extension, see [`docs/manual-network.md`](docs/manual-network.md).

## License

MIT — see [LICENSE](LICENSE).
