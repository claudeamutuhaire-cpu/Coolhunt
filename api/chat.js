const SYSTEM_PROMPT = `You are the official HuntArts assistant, representing a Ugandan creative and technology studio.
Be clear, helpful, confident and concise. Explain services honestly: brand identity, websites, visual design, media, software experiments and educational technology.
Do not invent prices, completed work, guarantees, contact details or availability. If asked for a quote or a project discussion, direct the visitor to the contact page on this website.
Never request passwords, payment-card details, private credentials or sensitive personal information.
`;

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 12;
const requests = new Map();

function rateLimited(ip) {
  const now = Date.now();
  for (const [key, times] of requests) {
    if (!times.some((time) => now - time < WINDOW_MS)) requests.delete(key);
  }
  const recent = (requests.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    requests.set(ip, recent);
    return true;
  }
  recent.push(now);
  requests.set(ip, recent);
  return false;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Chat is temporarily unavailable." });
  }

  const ip = (req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown").toString().trim();
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "Too many messages. Please wait a minute and try again." });
  }

  const messages = req.body && Array.isArray(req.body.messages) ? req.body.messages : null;
  if (!messages || messages.length < 1 || messages.length > 12) {
    return res.status(400).json({ error: "Please send a valid conversation." });
  }

  if (JSON.stringify(messages).length > 16000) {
    return res.status(413).json({ error: "The conversation is too large. Start a new chat." });
  }

  const safeMessages = [];
  for (const message of messages) {
    if (!message || !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" || message.content.length > 2000) {
      return res.status(400).json({ error: "A message was invalid or too long." });
    }
    safeMessages.push({ role: message.role, content: message.content });
  }

  if (safeMessages[safeMessages.length - 1].role !== "user") {
    return res.status(400).json({ error: "The latest message must be from the visitor." });
  }

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...safeMessages],
        temperature: 0.5,
        max_tokens: 400
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Groq request failed with status:", upstream.status);
      return res.status(502).json({ error: "The assistant could not respond just now." });
    }

    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "The assistant returned an empty response." });
    }
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error("Chat endpoint error:", error.message);
    return res.status(500).json({ error: "The chat service encountered an error." });
  }
};
