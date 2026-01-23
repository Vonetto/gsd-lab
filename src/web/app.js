const listEl = document.getElementById("idea-list");
const countEl = document.getElementById("idea-count");
const formEl = document.getElementById("idea-form");
const formErrorEl = document.getElementById("form-error");
const statusEl = document.getElementById("sync-status");
const searchInput = document.getElementById("search-input");
const clearFiltersButton = document.getElementById("clear-filters");
const tagCloudEl = document.getElementById("tag-cloud");
const activeTagsEl = document.getElementById("active-tags");

const DEFAULT_RICE = {
  reach: 3,
  impact: 3,
  confidence: 3,
  effort: 3,
};

const RICE_FIELDS = ["reach", "impact", "confidence", "effort"];

let allIdeas = [];
let ideasCache = [];
let tagCatalog = new Map();
let selectedTags = new Set();
let currentQuery = "";
let editing = null;
let toastTimer = null;
let searchTimer = null;

function setStatus(text, tone = "neutral") {
  statusEl.textContent = text;
  statusEl.dataset.tone = tone;
}

function setFormError(message) {
  formErrorEl.textContent = message || "";
}

function showToast(message, variant = "error") {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.className = `toast toast--${variant} toast--visible`;
  toast.textContent = message;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toast.classList.remove("toast--visible");
  }, 3000);
}

function normalizeTagKey(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags)
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

function getSearchTerms(query) {
  return query
    .trim()
    .split(/\s+/)
    .map((term) => term.toLowerCase())
    .filter(Boolean);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createHighlightFragment(text, terms) {
  const fragment = document.createDocumentFragment();
  if (!terms.length) {
    fragment.appendChild(document.createTextNode(text));
    return fragment;
  }

  const pattern = terms.map(escapeRegExp).join("|");
  const regex = new RegExp(pattern, "gi");
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const mark = document.createElement("mark");
    mark.textContent = match[0];
    fragment.appendChild(mark);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  return fragment;
}

function createBadge(text, className) {
  const badge = document.createElement("span");
  badge.className = `badge ${className}`;
  badge.textContent = text;
  return badge;
}

function updateCount(count) {
  const label = count === 1 ? "resultado" : "resultados";
  countEl.textContent = `${count} ${label}`;
}

function updateClearButton() {
  const hasFilters = currentQuery.length > 0 || selectedTags.size > 0;
  clearFiltersButton.disabled = !hasFilters;
}

function renderTagCloud() {
  tagCloudEl.innerHTML = "";

  const tags = Array.from(tagCatalog.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  if (tags.length === 0) {
    const empty = document.createElement("span");
    empty.className = "tag-chip tag-chip--muted";
    empty.textContent = "Sin tags";
    tagCloudEl.appendChild(empty);
    return;
  }

  tags.forEach(([key, label]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `tag-chip ${selectedTags.has(key) ? "tag-chip--active" : ""}`;
    chip.textContent = label;
    chip.addEventListener("click", () => toggleTag(key));
    tagCloudEl.appendChild(chip);
  });
}

function renderActiveTags() {
  activeTagsEl.innerHTML = "";
  if (selectedTags.size === 0) return;

  selectedTags.forEach((key) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tag-chip tag-chip--active";
    chip.textContent = tagCatalog.get(key) || key;
    chip.addEventListener("click", () => toggleTag(key));
    activeTagsEl.appendChild(chip);
  });
}

function toggleTag(tagKey) {
  if (selectedTags.has(tagKey)) {
    selectedTags.delete(tagKey);
  } else {
    selectedTags.add(tagKey);
  }
  renderActiveTags();
  renderTagCloud();
  applyFilters();
}

function clearFilters() {
  selectedTags.clear();
  searchInput.value = "";
  currentQuery = "";
  renderActiveTags();
  renderTagCloud();
  applyFilters();
}

function formatScore(score) {
  const value = Number(score);
  if (!Number.isFinite(value)) return "--";
  return value.toFixed(2);
}

function formatDate(iso) {
  if (!iso) return "--";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleString();
}

function createEditButton(field, ideaId) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "edit-button";
  button.textContent = "Edit";
  button.addEventListener("click", () => startEdit(ideaId, field));
  return button;
}

function startEdit(ideaId, field) {
  editing = { id: ideaId, field };
  renderIdeas(ideasCache, getSearchTerms(currentQuery));
}

function clearEdit() {
  editing = null;
  renderIdeas(ideasCache, getSearchTerms(currentQuery));
}

function isEditing(ideaId, field) {
  return editing && editing.id === ideaId && editing.field === field;
}

function getFieldValue(idea, field) {
  if (field === "tags") return normalizeTags(idea.tags).join(", ");
  if (field === "description") return idea.description ?? "";
  return idea[field] ?? "";
}

function parseRice(value, label) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
    throw new Error(`${label} must be 1-5`);
  }
  return parsed;
}

function parseFieldValue(field, raw) {
  const trimmed = String(raw ?? "").trim();
  switch (field) {
    case "title":
      if (!trimmed) throw new Error("Title is required");
      return trimmed;
    case "description":
      return trimmed ? trimmed : null;
    case "tags":
      return normalizeTags(trimmed);
    case "reach":
      return parseRice(trimmed, "Reach");
    case "impact":
      return parseRice(trimmed, "Impact");
    case "confidence":
      return parseRice(trimmed, "Confidence");
    case "effort":
      return parseRice(trimmed, "Effort");
    default:
      return trimmed;
  }
}

function hasValueChanged(idea, field, nextValue) {
  if (field === "tags") {
    const current = normalizeTags(idea.tags).join(", ");
    const next = normalizeTags(nextValue).join(", ");
    return current !== next;
  }
  if (field === "description") {
    const current = (idea.description ?? "").trim();
    const next = String(nextValue ?? "").trim();
    return current !== next;
  }
  if (RICE_FIELDS.includes(field)) {
    return Number(idea[field]) !== Number(nextValue);
  }
  return String(idea[field] ?? "").trim() !== String(nextValue ?? "").trim();
}

async function saveEdit(idea, field, rawValue) {
  try {
    const parsedValue = parseFieldValue(field, rawValue);
    if (!hasValueChanged(idea, field, parsedValue)) {
      clearEdit();
      return;
    }

    setStatus("Saving...", "muted");
    const res = await fetch(`/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: parsedValue }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Failed to update idea");
    }

    clearEdit();
    await refreshAllIdeas();
    await applyFilters();
    setStatus("Synced", "ok");
  } catch (err) {
    showToast(err instanceof Error ? err.message : "Unexpected error", "error");
    setStatus("Error", "error");
  }
}

function renderEditableField(idea, field, elementType = "input") {
  const wrapper = document.createElement("div");
  wrapper.className = "edit-row";

  const input = document.createElement(elementType);
  input.className = "edit-input";
  input.value = getFieldValue(idea, field);
  if (elementType === "textarea") {
    input.rows = 3;
  }

  if (RICE_FIELDS.includes(field)) {
    input.type = "number";
    input.min = "1";
    input.max = "5";
  }

  const actions = document.createElement("div");
  actions.className = "edit-actions";

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "button button--ghost";
  saveButton.textContent = "Save";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "button button--ghost";
  cancelButton.textContent = "Cancel";

  let ignoreBlur = false;

  const guardBlur = () => {
    ignoreBlur = true;
    setTimeout(() => {
      ignoreBlur = false;
    }, 0);
  };

  saveButton.addEventListener("pointerdown", guardBlur);
  cancelButton.addEventListener("pointerdown", guardBlur);

  saveButton.addEventListener("click", () => saveEdit(idea, field, input.value));
  cancelButton.addEventListener("click", () => clearEdit());

  input.addEventListener("blur", () => {
    if (ignoreBlur) return;
    saveEdit(idea, field, input.value);
  });

  if (!RICE_FIELDS.includes(field)) {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && elementType !== "textarea") {
        event.preventDefault();
        saveEdit(idea, field, input.value);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        clearEdit();
      }
    });
  }

  actions.appendChild(saveButton);
  actions.appendChild(cancelButton);

  wrapper.appendChild(input);
  wrapper.appendChild(actions);

  setTimeout(() => input.focus(), 0);

  return wrapper;
}

function renderTitleRow(idea, terms) {
  const row = document.createElement("div");
  row.className = "field-row";

  if (isEditing(idea.id, "title")) {
    row.appendChild(renderEditableField(idea, "title"));
    return row;
  }

  const title = document.createElement("h3");
  title.className = "idea-card__title";
  title.appendChild(createHighlightFragment(idea.title, terms));

  row.appendChild(title);
  row.appendChild(createEditButton("title", idea.id));
  return row;
}

function renderDescriptionRow(idea, terms) {
  const row = document.createElement("div");
  row.className = "field-row field-row--stack";

  if (isEditing(idea.id, "description")) {
    row.appendChild(renderEditableField(idea, "description", "textarea"));
    return row;
  }

  const desc = document.createElement("p");
  desc.className = "idea-card__desc";
  if (idea.description) {
    desc.appendChild(createHighlightFragment(idea.description, terms));
  } else {
    desc.textContent = "No description";
  }

  const actions = document.createElement("div");
  actions.className = "field-row__actions";
  actions.appendChild(createEditButton("description", idea.id));

  row.appendChild(desc);
  row.appendChild(actions);
  return row;
}

function renderTagsRow(idea) {
  const row = document.createElement("div");
  row.className = "field-row field-row--stack";

  if (isEditing(idea.id, "tags")) {
    row.appendChild(renderEditableField(idea, "tags"));
    return row;
  }

  const tagsRow = document.createElement("div");
  tagsRow.className = "idea-card__tags";
  if (idea.tags && idea.tags.length > 0) {
    idea.tags.forEach((tag) => tagsRow.appendChild(createBadge(tag, "badge--tag")));
  } else {
    tagsRow.appendChild(createBadge("no tags", "badge--muted"));
  }

  const actions = document.createElement("div");
  actions.className = "field-row__actions";
  actions.appendChild(createEditButton("tags", idea.id));

  row.appendChild(tagsRow);
  row.appendChild(actions);
  return row;
}

function renderRiceRow(idea) {
  const row = document.createElement("div");
  row.className = "rice-row";

  if (RICE_FIELDS.some((field) => isEditing(idea.id, field))) {
    const field = editing.field;
    row.appendChild(renderEditableField(idea, field));
    return row;
  }

  row.appendChild(createBadge(`R ${idea.reach}`, "badge--metric"));
  row.appendChild(createEditButton("reach", idea.id));
  row.appendChild(createBadge(`I ${idea.impact}`, "badge--metric"));
  row.appendChild(createEditButton("impact", idea.id));
  row.appendChild(createBadge(`C ${idea.confidence}`, "badge--metric"));
  row.appendChild(createEditButton("confidence", idea.id));
  row.appendChild(createBadge(`E ${idea.effort}`, "badge--metric"));
  row.appendChild(createEditButton("effort", idea.id));

  return row;
}

function renderIdeaCard(idea, terms, index) {
  const card = document.createElement("article");
  card.className = "idea-card";
  card.style.animationDelay = `${index * 20}ms`;

  const main = document.createElement("div");

  main.appendChild(renderTitleRow(idea, terms));
  main.appendChild(renderDescriptionRow(idea, terms));
  main.appendChild(renderTagsRow(idea));

  const meta = document.createElement("div");
  meta.className = "idea-card__meta";

  const scoreLabel = document.createElement("div");
  scoreLabel.className = "score__label";
  scoreLabel.textContent = "Score";

  const scoreValue = document.createElement("div");
  scoreValue.className = "score";
  scoreValue.textContent = formatScore(idea.score);

  const updated = document.createElement("div");
  updated.className = "updated";
  updated.textContent = `Updated: ${formatDate(idea.updatedAt)}`;

  meta.appendChild(scoreLabel);
  meta.appendChild(scoreValue);
  meta.appendChild(renderRiceRow(idea));
  meta.appendChild(updated);

  card.appendChild(main);
  card.appendChild(meta);

  return card;
}

function renderIdeas(ideas, terms) {
  listEl.innerHTML = "";
  updateCount(ideas.length);

  if (ideas.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Sin resultados. Intenta ajustar tu búsqueda o filtros.";
    listEl.appendChild(empty);
    return;
  }

  const sorted = [...ideas].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  sorted.forEach((idea, index) => listEl.appendChild(renderIdeaCard(idea, terms, index)));
}

async function fetchIdeas({ query = "", tags = [] } = {}) {
  const url = new URL("/api/ideas", window.location.origin);
  if (query) url.searchParams.set("q", query);
  if (tags.length > 0) url.searchParams.set("tags", tags.join(","));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to load ideas");
  return res.json();
}

async function refreshAllIdeas() {
  const ideas = await fetchIdeas();
  allIdeas = ideas;

  tagCatalog = new Map();
  ideas.forEach((idea) => {
    normalizeTags(idea.tags).forEach((tag) => {
      const key = normalizeTagKey(tag);
      if (!tagCatalog.has(key)) {
        tagCatalog.set(key, tag);
      }
    });
  });

  renderTagCloud();
  renderActiveTags();
}

async function applyFilters() {
  currentQuery = searchInput.value.trim();
  const terms = getSearchTerms(currentQuery);
  updateClearButton();

  if (currentQuery.length === 0 && selectedTags.size === 0) {
    ideasCache = allIdeas;
    renderIdeas(ideasCache, terms);
    return;
  }

  setStatus("Filtering...", "muted");
  try {
    const ideas = await fetchIdeas({
      query: currentQuery,
      tags: Array.from(selectedTags),
    });
    ideasCache = ideas;
    renderIdeas(ideasCache, terms);
    setStatus("Synced", "ok");
  } catch (err) {
    setStatus("Error", "error");
    renderIdeas([], terms);
  }
}

function debounceApplyFilters() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    applyFilters();
  }, 150);
}

function resetForm() {
  formEl.reset();
  formEl.querySelector("#reach").value = DEFAULT_RICE.reach;
  formEl.querySelector("#impact").value = DEFAULT_RICE.impact;
  formEl.querySelector("#confidence").value = DEFAULT_RICE.confidence;
  formEl.querySelector("#effort").value = DEFAULT_RICE.effort;
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  setFormError("");

  const formData = new FormData(formEl);
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const tagsRaw = String(formData.get("tags") || "").trim();

  try {
    if (!title) throw new Error("Title is required");

    const payload = {
      title,
      description: description || null,
      tags: tagsRaw
        ? tagsRaw
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      reach: parseRice(formData.get("reach"), "Reach"),
      impact: parseRice(formData.get("impact"), "Impact"),
      confidence: parseRice(formData.get("confidence"), "Confidence"),
      effort: parseRice(formData.get("effort"), "Effort"),
    };

    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Failed to create idea");
    }

    resetForm();
    await refreshAllIdeas();
    await applyFilters();
  } catch (err) {
    setFormError(err instanceof Error ? err.message : "Unexpected error");
  }
});

searchInput.addEventListener("input", () => {
  debounceApplyFilters();
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applyFilters();
  }
});

clearFiltersButton.addEventListener("click", clearFilters);

updateClearButton();
resetForm();
refreshAllIdeas().then(() => applyFilters());
