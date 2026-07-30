# TrainerDB AI Assistant – Chrome Extension

An AI-powered Chrome Extension that scans the content of the currently opened webpage and allows users to ask questions about that page using Google's Gemini AI.

Instead of manually searching through long webpages, the extension reads the visible content, provides it as context to the LLM, and generates accurate, context-aware responses.

---

# Features

- Scan the visible content of any webpage.
- Ask questions about the current page.
- AI-powered responses using Google Gemini.
- Refresh/Rescan page content anytime.
- Simple and lightweight chat interface.
- Secure local storage for the API key.
- Fast and easy Chrome Extension setup.

---

# Requirements

- Google Chrome Browser
- Google Gemini API Key
- Internet Connection

---

# Supported AI Provider

Currently, this project uses the **Google Gemini API** for generating AI responses.

---

# Project Workflow

1. Open any webpage.
2. Click the TrainerDB AI Assistant extension.
3. The extension scans the visible content of the page.
4. The scanned content is used as context for Gemini AI.
5. Ask any question related to the webpage.
6. Gemini generates an answer based on the available page content.

---

# Installation

## 1. Clone the Repository

```bash
git clone <repository-url>
cd trainerdb-ai-assistant
```

---

## 2. Get a Gemini API Key

1. Visit Google AI Studio.
2. Create a Gemini API Key.
3. Copy your API Key.

---

## 3. Load the Extension in Chrome

1. Open Chrome.
2. Navigate to:

```
chrome://extensions
```

3. Enable **Developer Mode**.
4. Click **Load Unpacked**.
5. Select the project folder.
6. Pin the extension from the Chrome toolbar.

---

## 4. Configure the Extension

1. Open the extension.
2. Click the **Settings** icon.
3. Paste your Gemini API Key.
4. Save the key.

---

## 5. Start Using

- Open any webpage.
- Launch the extension.
- Ask questions about the current page.
- Refresh the page context whenever needed.

---

# Security

- API keys are stored locally using Chrome Extension Storage.
- Keys are never stored inside the repository.
- For production deployment, it is recommended to move API requests to a backend server to keep API keys secure.

---

# Future Improvements

- Persistent chat history.
- Multi-page context support.
- Backend API integration.
- Streaming AI responses.
- Highlight selected text and ask AI.
- Website-wide search.
- Voice interaction.
- RAG-based retrieval for large websites.

---

# Demo Images

Watch the project demonstration here:

**Demo Images:**  
<img width="1085" height="602" alt="44444444444444444444444" src="https://github.com/user-attachments/assets/154877bb-c1d3-4044-a634-d3a5e04443ff" />
<img width="1007" height="582" alt="55555555555555555555" src="https://github.com/user-attachments/assets/d4158a9d-1b8c-4706-b453-30cb61f281ca" />
<img width="1027" height="595" alt="6666666666666666666" src="https://github.com/user-attachments/assets/0612dca8-c514-459e-988d-6e636936405e" />
<img width="962" height="582" alt="77777777777777777777777777" src="https://github.com/user-attachments/assets/53b6e021-0d61-4cf0-b18e-6b6515a9bcee" />


---

# How to Publish the Extension

After development, the extension can be published to the Chrome Web Store.

### Steps

1. Create a developer account on the Chrome Web Store.
2. Pay the one-time registration fee (if applicable).
3. Zip the extension project.
4. Upload the ZIP file to the Chrome Web Store Dashboard.
5. Fill in:
   - Extension Name
   - Description
   - Screenshots
   - Icons
   - Privacy Policy
6. Submit the extension for Google's review.
7. Once approved, users can install it directly from the Chrome Web Store.

---

# Tech Stack

- HTML
- CSS
- JavaScript
- Chrome Extension Manifest V3
- Google Gemini API

---

# License

This project is intended for educational and development purposes.
