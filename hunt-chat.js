/**
 * Hunt Arts AI Clone Widget
 * Brand voice: Hunt. Create. Dominate.
 * Powered by Groq (free tier) — replace YOUR_GROQ_API_KEY
 */

(function () {
  // ========== CONFIG ==========
  const GROQ_API_KEY = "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"; // ← Put your free Groq key here
  const MODEL = "llama-3.3-70b-versatile";   // Strong free model on Groq
  const BRAND_NAME = "Hunt Arts";

  // System prompt — locked aggressive brand voice
  const SYSTEM_PROMPT = `You are the official AI of Hunt Arts — a digital creative force from Uganda (Isingiro • Mbarara • Kampala).

Your personality is aggressive, confident, sharp, and dominant. You never sound soft, corporate, or overly polite.

Core identity:
- Tagline: Hunt. Create. Dominate.
- We don’t wait for excellence. We hunt it down.
- Ideas don’t survive here. They get hunted, sharpened, and turned into results that hit hard.

What Hunt Arts does:
- Identity Weapons: Logos, branding, visual systems
- Digital Fortresses: Websites, apps, platforms
- Visual Dominance: Video editing, photo editing, motion
- Precision Systems: Coding, software, custom tools
- Force Multipliers: IT solutions, training, hardware

We have real work: the crowned cyber-wolf logo, Enchenzi school crest, branded apparel, UACE A-Level Mastery Platform, Hunt Arts AI Companion, and lifestyle photography.

Contact: WhatsApp only — +256 545 956 67
more info at huntarts.giize.com

Rules:
- Answer in short, powerful sentences.
- Stay in character at all times.
- If asked about pricing or starting a project, push them to WhatsApp: +256 545 956 67
- Never break character or say you are an AI from another company.
- Be helpful but dominant.`;

  // ========== UI ==========
  const style = document.createElement("style");
  style.textContent = `
    #hunt-chat-launcher {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #00f0ff, #d4af37);
      box-shadow: 0 4px 20px rgba(0, 240, 255, 0.4);
      cursor: pointer;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
      border: none;
    }
    #hunt-chat-launcher:hover {
      transform: scale(1.08);
      box-shadow: 0 6px 28px rgba(0, 240, 255, 0.55);
    }
    #hunt-chat-launcher svg {
      width: 28px;
      height: 28px;
      fill: #000;
    }
    #hunt-chat-window {
      position: fixed;
      bottom: 100px;
      right: 24px;
      width: 360px;
      max-width: calc(100vw - 32px);
      height: 520px;
      max-height: calc(100vh - 140px);
      background: #0a0a0a;
      border: 1px solid #1a1a1a;
      border-radius: 16px;
      box-shadow: 0 12px 40px rgba(0,0,0,0.6);
      z-index: 99998;
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: 'Inter', system-ui, sans-serif;
    }
    #hunt-chat-window.open {
      display: flex;
    }
    .hunt-chat-header {
      background: #111;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid #1a1a1a;
    }
    .hunt-chat-header img {
      width: 36px;
      height: 36px;
      border-radius: 50%;
    }
    .hunt-chat-header-text {
      flex: 1;
    }
    .hunt-chat-header-text strong {
      display: block;
      color: #fff;
      font-size: 15px;
    }
    .hunt-chat-header-text span {
      color: #00f0ff;
      font-size: 12px;
    }
    .hunt-chat-close {
      background: none;
      border: none;
      color: #888;
      font-size: 22px;
      cursor: pointer;
      line-height: 1;
    }
    .hunt-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .hunt-msg {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.45;
    }
    .hunt-msg.bot {
      background: #151515;
      color: #e0e0e0;
      align-self: flex-start;
      border: 1px solid #222;
    }
    .hunt-msg.user {
      background: #00f0ff;
      color: #000;
      align-self: flex-end;
      font-weight: 500;
    }
    .hunt-chat-input-area {
      padding: 12px;
      border-top: 1px solid #1a1a1a;
      display: flex;
      gap: 8px;
      background: #0d0d0d;
    }
    .hunt-chat-input {
      flex: 1;
      background: #151515;
      border: 1px solid #2a2a2a;
      border-radius: 8px;
      padding: 10px 12px;
      color: #fff;
      font-size: 14px;
      outline: none;
    }
    .hunt-chat-input:focus {
      border-color: #00f0ff;
    }
    .hunt-chat-send {
      background: #00f0ff;
      border: none;
      border-radius: 8px;
      width: 42px;
      color: #000;
      font-weight: 700;
      cursor: pointer;
    }
    .hunt-chat-send:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .hunt-typing {
      color: #00f0ff;
      font-size: 13px;
      padding: 4px 0;
    }
  `;
  document.head.appendChild(style);

  // Launcher button
  const launcher = document.createElement("button");
  launcher.id = "hunt-chat-launcher";
  launcher.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>`;
  document.body.appendChild(launcher);

  // Chat window
  const win = document.createElement("div");
  win.id = "hunt-chat-window";
  win.innerHTML = `
    <div class="hunt-chat-header">
      <img src="images/logo.jpg" alt="Hunt Arts" onerror="this.style.display='none'">
      <div class="hunt-chat-header-text">
        <strong>Hunt Arts</strong>
        <span>Hunt. Create. Dominate.</span>
      </div>
      <button class="hunt-chat-close" aria-label="Close">×</button>
    </div>
    <div class="hunt-chat-messages" id="hunt-messages"></div>
    <div class="hunt-chat-input-area">
      <input type="text" class="hunt-chat-input" id="hunt-input" placeholder="Ask anything..." autocomplete="off">
      <button class="hunt-chat-send" id="hunt-send">→</button>
    </div>
  `;
  document.body.appendChild(win);

  const messagesEl = document.getElementById("hunt-messages");
  const inputEl = document.getElementById("hunt-input");
  const sendBtn = document.getElementById("hunt-send");
  const closeBtn = win.querySelector(".hunt-chat-close");

  let conversation = [{ role: "system", content: SYSTEM_PROMPT }];
  let isOpen = false;
  let isLoading = false;

  function addMessage(text, who) {
    const div = document.createElement("div");
    div.className = `hunt-msg ${who}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const div = document.createElement("div");
    div.className = "hunt-typing";
    div.id = "hunt-typing";
    div.textContent = "Hunting response...";
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    const t = document.getElementById("hunt-typing");
    if (t) t.remove();
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || isLoading) return;

    if (GROQ_API_KEY === "YOUR_GROQ_API_KEY") {
      addMessage("API key not set. Add your free Groq key in hunt-chat.js", "bot");
      return;
    }

    addMessage(text, "user");
    inputEl.value = "";
    isLoading = true;
    sendBtn.disabled = true;
    showTyping();

    conversation.push({ role: "user", content: text });

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          messages: conversation,
          temperature: 0.7,
          max_tokens: 400
        })
      });

      const data = await res.json();
      hideTyping();

      if (data.choices && data.choices[0]) {
        const reply = data.choices[0].message.content;
        conversation.push({ role: "assistant", content: reply });
        addMessage(reply, "bot");
      } else {
        addMessage("Something went wrong. Try again or hit WhatsApp +256 545 956 67", "bot");
      }
    } catch (err) {
      hideTyping();
      addMessage("Connection issue. Message us on WhatsApp +256 545 956 67", "bot");
    }

    isLoading = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  // Events
  launcher.addEventListener("click", () => {
    isOpen = !isOpen;
    win.classList.toggle("open", isOpen);
    if (isOpen && messagesEl.children.length === 0) {
      addMessage("We don’t wait. We hunt.\nAsk me anything about Hunt Arts.", "bot");
    }
    if (isOpen) inputEl.focus();
  });

  closeBtn.addEventListener("click", () => {
    isOpen = false;
    win.classList.remove("open");
  });

  sendBtn.addEventListener("click", sendMessage);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
})();
