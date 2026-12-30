// KB app: Supabase Auth (invite-only) + articles from Supabase with RLS.
// Demo mode (placeholder config) loads bundled sample articles instead.

const cfg = window.KB_CONFIG || {};
const isDemo =
  !cfg.supabaseUrl ||
  cfg.supabaseUrl.includes("YOUR-PROJECT-REF") ||
  !cfg.supabaseAnonKey ||
  cfg.supabaseAnonKey.includes("YOUR-");

const supabaseClient = isDemo
  ? null
  : window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

const state = {
  articles: [],
  role: "user", // user | tech | admin
  audienceFilter: "all",
  categoryFilter: "all",
  query: ""
};

const $ = (id) => document.getElementById(id);
const SAFETY_LABEL = {
  green: "🟢 Safe",
  yellow: "🟡 Ticket + approval",
  red: "🔴 Escalate"
};

// ---------- markdown-lite renderer (escape first, then format) ----------
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function inlineMd(s) {
  return escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function renderBody(md) {
  const lines = String(md || "").split("\n");
  let html = "";
  let inCode = false;
  let codeBuf = [];
  let inList = false;

  const closeList = () => {
    if (inList) { html += "</ul>"; inList = false; }
  };

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        html += `<div class="code-block"><button class="copy-btn" type="button">Copy</button><pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre></div>`;
        codeBuf = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    if (line.startsWith("## ")) {
      closeList();
      html += `<h2>${inlineMd(line.slice(3))}</h2>`;
    } else if (line.startsWith("- ")) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${inlineMd(line.slice(2))}</li>`;
    } else if (line.trim() === "") {
      closeList();
    } else {
      closeList();
      html += `<p>${inlineMd(line)}</p>`;
    }
  }
  closeList();
  return html;
}

// ---------- views ----------
function show(view) {
  for (const v of ["auth-view", "library-view", "article-view"]) {
    $(v).hidden = v !== view;
  }
  window.scrollTo({ top: 0 });
}

function metaTags(a) {
  return `
    <span class="tag audience-${a.audience}">${a.audience === "tech" ? "Tech runbook" : "User guide"}</span>
    <span class="tag">${escapeHtml(a.category)}</span>
    <span class="tag safety-${a.safety}">${SAFETY_LABEL[a.safety] || a.safety}</span>`;
}

function visibleArticles() {
  const q = state.query.trim().toLowerCase();
  return state.articles.filter((a) => {
    if (state.audienceFilter !== "all" && a.audience !== state.audienceFilter) return false;
    if (state.categoryFilter !== "all" && a.category !== state.categoryFilter) return false;
    if (!q) return true;
    return [a.title, a.summary, a.category, a.body]
      .join(" ").toLowerCase().includes(q);
  });
}

function renderChips() {
  const audiences = state.role === "user"
    ? [["all", "All guides"]]
    : [["all", "Everything"], ["user", "User guides"], ["tech", "Tech runbooks"]];
  $("audience-filters").innerHTML = audiences.map(([value, label]) =>
    `<button class="chip ${state.audienceFilter === value ? "active" : ""}" data-audience="${value}">${label}</button>`
  ).join("");

  const categories = ["all", ...new Set(state.articles.map((a) => a.category))].sort(
    (x, y) => (x === "all" ? -1 : y === "all" ? 1 : x.localeCompare(y))
  );
  $("category-filters").innerHTML = categories.map((c) =>
    `<button class="chip ${state.categoryFilter === c ? "active" : ""}" data-category="${escapeHtml(c)}">${c === "all" ? "All categories" : escapeHtml(c)}</button>`
  ).join("");

  document.querySelectorAll("[data-audience]").forEach((b) =>
    b.addEventListener("click", () => { state.audienceFilter = b.dataset.audience; renderLibrary(); }));
  document.querySelectorAll("[data-category]").forEach((b) =>
    b.addEventListener("click", () => { state.categoryFilter = b.dataset.category; renderLibrary(); }));
}

function renderLibrary() {
  renderChips();
  const list = visibleArticles();
  $("result-count").textContent =
    `${list.length} article${list.length === 1 ? "" : "s"}` +
    (state.role === "user" ? "" : ` · signed in as ${state.role}`);
  $("empty-state").hidden = list.length > 0;
  $("cards").innerHTML = list.map((a) => `
    <button class="card" data-slug="${escapeHtml(a.slug)}">
      <div class="card-meta">${metaTags(a)}</div>
      <h3>${escapeHtml(a.title)}</h3>
      <p>${escapeHtml(a.summary)}</p>
    </button>`).join("");
  document.querySelectorAll(".card").forEach((card) =>
    card.addEventListener("click", () => openArticle(card.dataset.slug)));
}

function openArticle(slug) {
  const a = state.articles.find((x) => x.slug === slug);
  if (!a) return;
  $("article-meta").innerHTML = metaTags(a);
  $("article-title").textContent = a.title;
  $("article-summary").textContent = a.summary;
  $("article-body").innerHTML = renderBody(a.body);
  document.querySelectorAll(".copy-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const code = btn.parentElement.querySelector("code").textContent;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = "Copy"), 1500);
      } catch { btn.textContent = "Select + copy"; }
    }));
  history.replaceState(null, "", `#${slug}`);
  show("article-view");
}

// ---------- data ----------
async function loadDemo() {
  const res = await fetch("data/articles.json");
  state.articles = await res.json();
  state.role = "tech"; // demo shows both audiences
  $("demo-banner").hidden = false;
  $("role-badge").hidden = false;
  $("role-badge").textContent = "Demo";
  show("library-view");
  renderLibrary();
  const slug = location.hash.slice(1);
  if (slug) openArticle(slug);
}

async function loadFromSupabase(user) {
  const { data: profile } = await supabaseClient
    .from("profiles").select("role").eq("id", user.id).single();
  state.role = profile?.role || "user";

  // RLS decides what comes back: users get user guides,
  // tech/admin also get runbooks.
  const { data, error } = await supabaseClient
    .from("articles")
    .select("slug,title,audience,category,safety,summary,body")
    .order("audience").order("category").order("title");
  if (error) throw error;
  state.articles = data || [];

  $("role-badge").hidden = false;
  $("role-badge").textContent = state.role;
  $("sign-out").hidden = false;
  show("library-view");
  renderLibrary();
  const slug = location.hash.slice(1);
  if (slug) openArticle(slug);
}

// ---------- wiring ----------
$("search").addEventListener("input", (e) => {
  state.query = e.target.value;
  renderLibrary();
});
$("back-btn").addEventListener("click", () => {
  history.replaceState(null, "", location.pathname);
  show("library-view");
});
$("sign-out").addEventListener("click", async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  location.reload();
});
$("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("auth-error").textContent = "";
  $("auth-submit").disabled = true;
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: $("auth-email").value.trim(),
    password: $("auth-password").value
  });
  $("auth-submit").disabled = false;
  if (error) {
    $("auth-error").textContent = "Sign-in failed. Check your details, or ask for an invite.";
    return;
  }
  try { await loadFromSupabase(data.user); }
  catch { $("auth-error").textContent = "Signed in, but articles failed to load. Tell the admin."; }
});

(async function init() {
  if (isDemo) { await loadDemo(); return; }
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session?.user) {
    try { await loadFromSupabase(session.user); return; } catch { /* fall through */ }
  }
  show("auth-view");
})();
