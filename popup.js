const chatLog = document.getElementById("chatLog");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const refreshBtn = document.getElementById("refreshBtn");
const contextStatus = document.getElementById("contextStatus");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const apiKeyInput = document.getElementById("apiKeyInput");
const saveKeyBtn = document.getElementById("saveKeyBtn");

let pageContext = "";
let history = []; // { role: "user"|"assistant", content: "..." }

function addMessage(role, text) {
  const el = document.createElement("div");
  el.className = `msg ${role}`;
  el.textContent = text;
  chatLog.appendChild(el);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// ---------- API KEY HANDLING ----------
async function getApiKey() {
  const { apiKey } = await chrome.storage.local.get("apiKey");
  return apiKey || "";
}

async function initSettings() {
  const key = await getApiKey();
  settingsPanel.classList.toggle("hidden", !!key);
}

settingsBtn.addEventListener("click", () => {
  settingsPanel.classList.toggle("hidden");
});

saveKeyBtn.addEventListener("click", async () => {
  const key = apiKeyInput.value.trim();
  if (!key) return;
  await chrome.storage.local.set({ apiKey: key });
  apiKeyInput.value = "";
  settingsPanel.classList.add("hidden");
  addMessage("system", "API key saved.");
});

// ---------- PAGE SCANNING ----------
async function scanCurrentPage() {
  contextStatus.textContent = "Scanning page...";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body.innerText,
    });

    // Keep it within a reasonable size for the model
    pageContext = (result || "").slice(0, 15000);
    const title = tab.title || "this page";
    contextStatus.textContent = `Loaded: "${title}" (${pageContext.length} chars)`;
  } catch (err) {
    contextStatus.textContent = "Could not read this page (try a normal http/https tab).";
    pageContext = "";
  }
}

refreshBtn.addEventListener("click", scanCurrentPage);

// ---------- CLAUDE API CALL ----------
async function askClaude(question) {
  const apiKey = await getApiKey();
  if (!apiKey) {
    addMessage("system", "Please add your Anthropic API key in settings (⚙️) first.");
    return;
  }

  const systemPrompt = pageContext
    ? `You are a helpful assistant answering questions about the current web page the user is viewing. Use the page content below to answer accurately. If the answer isn't in the content, say so.\n\n--- PAGE CONTENT ---\n${pageContext}`
    : `You are a helpful assistant. No page content has been loaded yet, so answer generally and suggest the user click "Scan Page".`;

  const messages = [...history, { role: "user", content: question }];

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1000,
        system: systemPrompt,
        messages,
      }),
    });

    const data = await response.json();

    if (data.error) {
      addMessage("system", `API error: ${data.error.message || "unknown error"}`);
      return;
    }

    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    history.push({ role: "user", content: question });
    history.push({ role: "assistant", content: text });

    addMessage("assistant", text || "(no response)");
  } catch (err) {
    addMessage("system", `Request failed: ${err.message}`);
  }
}

// ---------- SEND HANDLER ----------
async function handleSend() {
  const text = userInput.value.trim();
  if (!text) return;
  addMessage("user", text);
  userInput.value = "";
  sendBtn.disabled = true;
  await askClaude(text);
  sendBtn.disabled = false;
}

sendBtn.addEventListener("click", handleSend);
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

// ---------- INIT ----------
(async function init() {
  await initSettings();
  await scanCurrentPage();
  addMessage("system", "Ask me anything about the page you're currently viewing.");
})();
