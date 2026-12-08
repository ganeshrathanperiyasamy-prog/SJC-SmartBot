const API = "http://127.0.0.1:8000";
const form = document.getElementById("chatForm");
const input = document.getElementById("question");
const messages = document.getElementById("messages");
const language = document.getElementById("language");
const welcome = messages.innerHTML;

function addMessage(text, who, sources=[]) {
  const row = document.createElement("div");
  row.className = `message ${who}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = who === "user" ? "You" : "✦";
  const content = document.createElement("div");
  content.className = "content";
  content.textContent = text;
  if (sources.length) {
    const src = document.createElement("div");
    src.className = "sources";
    src.textContent = "Sources: " + sources.map(s => `${s.file}, page ${s.page}`).join(" · ");
    content.appendChild(src);
  }
  row.append(avatar, content);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
}

async function sendQuestion(question) {
  const q = question.trim();
  if (!q) return;
  const start = messages.querySelector(".welcome");
  if (start) start.remove();
  addMessage(q, "user");
  input.value = "";
  input.disabled = true;
  try {
    const response = await fetch(`${API}/chat`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({question:q, language:language.value})
    });
    if (!response.ok) throw new Error(`Server returned ${response.status}`);
    const data = await response.json();
    addMessage(data.answer || "No answer was returned.", "bot", data.sources || []);
  } catch (err) {
    addMessage("Cannot connect to the backend. Make sure the backend server is running in PowerShell.", "bot");
  } finally {
    input.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  sendQuestion(input.value);
});
document.getElementById("newChat").addEventListener("click", () => {
  messages.innerHTML = welcome;
});
messages.addEventListener("click", e => {
  if (e.target.matches(".suggestions button")) sendQuestion(e.target.textContent);
});
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});
