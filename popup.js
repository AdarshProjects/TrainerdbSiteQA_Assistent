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
  if (apiKey) return apiKey;

  // Optional local config.js
  if (
    typeof LOCAL_API_KEY !== "undefined" &&
    LOCAL_API_KEY !== "PASTE_YOUR_KEY_HERE"
  ) {
    return LOCAL_API_KEY;
  }

  return "";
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

  await chrome.storage.local.set({
    apiKey: key,
  });

  apiKeyInput.value = "";
  settingsPanel.classList.add("hidden");

  addMessage("system", "Gemini API Key Saved Successfully.");
});

// ---------- PAGE SCANNING ----------
async function scanCurrentPage() {
  contextStatus.textContent = "Scanning page...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    const [{ result }] = await chrome.scripting.executeScript({
      target: {
        tabId: tab.id,
      },
      func: () => {
  const page = {
    title: document.title,

    headings: [...document.querySelectorAll("h1,h2,h3")]
      .map(e => e.innerText)
      .filter(Boolean),

    buttons: [...document.querySelectorAll("button,a")]
      .map(e => e.innerText)
      .filter(Boolean),

    body: document.body.innerText
  };

  return JSON.stringify(page);
},
    });

    // Limit size sent to Gemini
    pageContext = (result || "").slice(0, 30000);

    const title = tab.title || "Current Page";

    contextStatus.textContent = `Loaded: "${title}" (${pageContext.length} chars)`;
  } catch (err) {
    contextStatus.textContent =
      "Could not scan page. Please open a normal website.";

    pageContext = "";
  }
}

refreshBtn.addEventListener("click", scanCurrentPage);

// ---------- GEMINI API ----------
async function askGemini(question) {
  const apiKey = await getApiKey();

  if (!apiKey) {
    addMessage(
      "system",
      "Please add your Gemini API key in Settings (⚙️)."
    );
    return;
  }

  const systemPrompt = pageContext
  ? `
You are TrainerDB AI Copilot.

You help users understand the current TrainerDB webpage.

Instructions:

- Use the webpage as the primary source.
- Answer directly if the information exists.
- If the answer requires simple reasoning from the page, do that.
- If the answer isn't on the page, clearly say:
  "I couldn't find this information on the current page."
- If the page contains actions like buttons or links, explain how the user can use them.
- Keep answers concise and helpful.

================ PAGE CONTENT ================

${pageContext}
`
  : `
No webpage has been scanned yet.

Ask the user to click "Scan Page".
`;

  const messages = [...history, { role: "user", content: question }];

  const prompt = `
${systemPrompt}

================ Conversation ================

${messages
  .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
  .join("\n")}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
  contents: [
    {
      parts: [
        {
          text: prompt,
        },
      ],
    },
  ],
  generationConfig: {
    temperature: 0.3,
    topP: 0.9,
    maxOutputTokens: 800,
  },
}),
      }
    );

    const data = await response.json();
    if (!response.ok) {
  addMessage("system", `HTTP Error ${response.status}`);
  console.error(data);
  return;
}

    if (data.error) {
      addMessage(
        "system",
        `Gemini API Error: ${data.error.message}`
      );
      return;
    }

    const text =
  data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text)
    .join("") ||
  "No response from Gemini.";

    history.push({
      role: "user",
      content: question,
    });

    history.push({
      role: "assistant",
      content: text,
    });

    addMessage("assistant", text);
  } catch (err) {
    addMessage(
      "system",
      `Request Failed: ${err.message}`
    );
  }
}

// ---------- SEND ----------
async function handleSend() {
  const text = userInput.value.trim();

  if (!text) return;

  addMessage("user", text);

  userInput.value = "";

  sendBtn.disabled = true;

  await askGemini(text);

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

  addMessage(
    "system",
    "TrainerDB AI Assistant is ready.\nAsk me anything about the current page."
  );
})();