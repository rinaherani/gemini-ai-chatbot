const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

let conversation = [];

function addMessage(who, text, id) {
  const div = document.createElement("div");
  div.className = who;
  div.textContent = text;
  if (id) div.id = id;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  addMessage("user", userMessage);
  conversation.push({ role: "user", content: userMessage });
  input.value = "";

  const thinkingId = "thinking";
  addMessage("bot", "Gemini is thinking...", thinkingId);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation }),
    });

    const data = await res.json();
    document.getElementById(thinkingId)?.remove();

    if (data.result) {
      addMessage("bot", data.result);
      conversation.push({ role: "model", content: data.result });
    } else {
      addMessage("bot", "Maaf, tidak ada jawaban.");
    }
  } catch (err) {
    document.getElementById(thinkingId)?.remove();
    addMessage("bot", "Gagal terhubung ke server.");
  }
});
