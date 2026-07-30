# TrainerDB AI Assistant — Chrome Extension (MVP)

A Chrome extension popup that reads the text of whatever page you're currently
viewing and lets you ask an AI (Claude) questions about it.

## How it works
1. You open any page (e.g. trainerdb.com) and click the extension icon.
2. It automatically scans the visible text of that page.
3. You type a question in the chat box — it sends your question + the page
   text to Claude's API and shows the answer.

## Step 1 — Get an API key
1. Go to https://console.anthropic.com
2. Sign up / log in, then create an API key under "API Keys".
3. Copy the key (starts with `sk-ant-...`). Keep it private — treat it like a password.

## Step 2 — Load the extension in Chrome
1. Open Chrome and go to `chrome://extensions`
2. Turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked**.
4. Select this folder (`trainerdb-assistant`).
5. The extension will appear in your toolbar (puzzle-piece icon → pin it).

## Step 3 — Use it
1. Click the extension icon on any page.
2. First time only: click the ⚙️ icon, paste your API key, click **Save Key**.
3. It auto-scans the current page. Click **↻ Scan Page** any time to re-read
   the page (e.g. after navigating).
4. Type a question and hit Enter / click Send.

## Notes & limitations (read before showing this to anyone else)
- **Your API key is stored only in your local browser's extension storage**
  (`chrome.storage.local`) — it is not sent anywhere except directly to
  Anthropic's API when you ask a question.
- Because this calls the Anthropic API **directly from the browser**, the key
  is technically visible to anyone who inspects the extension's storage on
  your machine. This is fine for personal use/testing, but **do not publish
  this to the Chrome Web Store as-is** — for a real product you'd route calls
  through your own backend server so the key never touches the browser.
- Page scanning uses `document.body.innerText`, so it grabs visible text only
  (not images, not text behind buttons that require clicking, not iframes).
  This is why it works for reading job listings/text content, but won't "see"
  something like a video or a canvas-rendered chart.
- Page content is capped at 15,000 characters to keep requests fast and
  affordable — long pages get truncated.
- Conversation memory is per-session only (closing the popup clears history)
  — this is intentional for the MVP, easy to extend with `chrome.storage`
  later if you want persistent chat history.

## Natural next steps (once this works)
1. **Persist chat history** across popup opens using `chrome.storage.local`.
2. **Multi-page context**: let the user add several tabs/pages to context
   (e.g. homepage + job-list + trainers) instead of just the active tab.
3. **Move the API key server-side**: build a tiny backend (even a free
   Cloudflare Worker) that holds the real key, and have the extension call
   your backend instead of Anthropic directly — this is the safe way to ship
   this to other users.
4. **Highlight-to-ask**: let the user select text on the page and right-click
   → "Ask AI about this" instead of always using the whole page.
5. **Streaming responses** instead of waiting for the full answer.
