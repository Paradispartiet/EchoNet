/* EchoNet Prototype JS
 - Local thread storage (localStorage)
 - Simple "AI agent" mock for demo (rule-based)
 - Clean code, no frameworks
*/

const state = {
  threads: [],
  currentThreadId: null,
  agentEnabled: true
};

// ---------- Utilities ----------
const $ = (sel) => document.querySelector(sel);
const el = (tag, opts={}) => Object.assign(document.createElement(tag), opts);

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function save() {
  localStorage.setItem("echonet_threads", JSON.stringify(state.threads));
}

function load() {
  try {
    state.threads = JSON.parse(localStorage.getItem("echonet_threads") || "[]");
  } catch(_) {
    state.threads = [];
  }
}

// ---------- Threads ----------
function createThread(title="Ny tråd") {
  const id = uid();
  const t = { id, title, messages: [] };
  state.threads.unshift(t);
  state.currentThreadId = id;
  save();
  renderThreadList();
  openThread(id);
}

function openThread(id) {
  state.currentThreadId = id;
  const t = getThread();
  $("#threadTitle").textContent = t.title || "Ny tråd";
  renderMessages();
  renderThreadList();
}

function renameThread(newTitle) {
  const t = getThread();
  if (!t) return;
  t.title = newTitle.trim() || "Ny tråd";
  save();
  renderThreadList();
}

function deleteThread(id) {
  const idx = state.threads.findIndex(t => t.id === id);
  if (idx >= 0) {
    state.threads.splice(idx, 1);
    if (state.currentThreadId === id) {
      state.currentThreadId = state.threads[0]?.id || null;
    }
    save();
    renderThreadList();
    if (state.currentThreadId) openThread(state.currentThreadId);
    else clearChat();
  }
}

function getThread() {
  return state.threads.find(t => t.id === state.currentThreadId);
}

// ---------- Messages ----------
function addMessage(role, content) {
  const t = getThread();
  if (!t) return;
  t.messages.push({
    id: uid(),
    role,
    content: content.trim(),
    ts: new Date().toISOString()
  });
  save();
  renderMessages();
}

function renderMessages() {
  const t = getThread();
  const wrap = $("#messages");
  wrap.innerHTML = "";
  if (!t) return;
  t.messages.forEach(m => {
    const div = el("div", { className: `msg ${m.role}`, textContent: m.content });
    wrap.appendChild(div);
  });
  updateThreadLine(t);
  wrap.scrollTop = wrap.scrollHeight;
}

function updateThreadLine(t) {
  const line = $("#threadLine");
  const last = t.messages.slice(-6).map(m => (m.role === "user" ? "●" : "○")).join(" ");
  line.title = "Tråd-resymé (siste meldinger)";
  line.setAttribute("data-last", last);
}

// ---------- Export ----------
function exportAll() {
  const data = {
    exported_at: new Date().toISOString(),
    threads: state.threads
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: "echonet_threads.json" });
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// ---------- Agent (mock) ----------
async function agentReply(userText) {
  // Very simple mock to simulate an AI-agent.
  // Rules: detect commands and respond tersely.
  const t = userText.toLowerCase();
  if (t.includes("liste") || t.includes("list")) {
    return "Her er en kort liste:\n1) Punkt én\n2) Punkt to\n3) Punkt tre";
  }
  if (t.includes("oppsummer")) {
    const thr = getThread();
    const n = thr?.messages?.filter(m => m.role === "user").length || 0;
    return `Oppsummering: ${n} bruker-meldinger så langt i denne tråden.`;
  }
  if (t.includes("hjelp")) {
    return "Skriv en melding. Bruk 'oppsummer' for hurtig oppsummering, eller 'liste' for eksempel-liste.";
  }
  // Default echo with slight transformation
  return "Skjønner. Du skrev: “" + userText.replace(/"/g, '«') + "”. (Dette er en mock – byttes ut med ekte API senere.)";
}

// ---------- Events ----------
function clearChat() {
  $("#threadTitle").textContent = "";
  $("#messages").innerHTML = "";
  $("#threadLine").removeAttribute("data-last");
}

function renderThreadList() {
  const ul = $("#threadList");
  ul.innerHTML = "";
  state.threads.forEach(t => {
    const li = el("li");
    const btn = el("button", { textContent: t.title || "Ny tråd" });
    if (t.id === state.currentThreadId) btn.setAttribute("aria-current", "true");
    const meta = el("span", { className:"meta" });
    const last = t.messages.at(-1);
    meta.textContent = last ? (last.role === "user" ? "Du: " : "AI: ") + (last.content.slice(0, 48) + (last.content.length>48 ? "…" : "")) : "Tom";
    btn.addEventListener("click", () => openThread(t.id));
    li.appendChild(btn);
    li.appendChild(meta);
    ul.appendChild(li);
  });
}

function initDemoIfEmpty() {
  if (state.threads.length === 0) {
    const id = uid();
    state.threads.push({
      id,
      title: "Første tråd",
      messages: [
        { id: uid(), role: "assistant", content: "Hei! Jeg er din EchoNet-agent (mock). Skriv 'hjelp' for tips.", ts: new Date().toISOString() }
      ]
    });
    state.currentThreadId = id;
    save();
  }
}

// DOM ready
document.addEventListener("DOMContentLoaded", () => {
  load();
  initDemoIfEmpty();
  renderThreadList();
  openThread(state.currentThreadId);

  $("#newThreadBtn").addEventListener("click", () => createThread("Ny tråd"));
  $("#exportBtn").addEventListener("click", exportAll);
  $("#agentToggle").addEventListener("change", (e) => {
    state.agentEnabled = e.target.checked;
  });

  $("#threadTitle").addEventListener("input", (e) => {
    renameThread(e.target.textContent);
  });

  $("#composer").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("#msgInput");
    const text = input.value.trim();
    if (!text) return;
    addMessage("user", text);
    input.value = "";
    if (state.agentEnabled) {
      // small delay to feel more natural
      setTimeout(async () => {
        const reply = await agentReply(text);
        addMessage("assistant", reply);
      }, 250);
    }
  });
});
