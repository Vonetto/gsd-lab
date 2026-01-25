const listEl = document.getElementById("idea-list");
const countEl = document.getElementById("idea-count");
const formEl = document.getElementById("idea-form");
const formErrorEl = document.getElementById("form-error");
const projectFormEl = document.getElementById("project-form");
const projectErrorEl = document.getElementById("project-error");
const projectNameInput = document.getElementById("project-name");
const projectDescriptionInput = document.getElementById("project-description");
const projectColorInput = document.getElementById("project-color");
const projectIconSelect = document.getElementById("project-icon");
const projectColorPicker = document.getElementById("project-color-picker");
const statusEl = document.getElementById("sync-status");
const searchInput = document.getElementById("search-input");
const clearFiltersButton = document.getElementById("clear-filters");
const tagCloudEl = document.getElementById("tag-cloud");
const activeTagsEl = document.getElementById("active-tags");
const searchArea = document.getElementById("search-area");
const projectViewEl = document.getElementById("project-view");
const projectListEl = document.getElementById("project-list");
const ideasViewEl = document.getElementById("ideas-view");
const newProjectButton = document.getElementById("new-project");
const backButton = document.getElementById("back-to-projects");
const mainTitle = document.getElementById("main-title");
const mainSubtitle = document.getElementById("main-subtitle");
const exportToggle = document.getElementById("export-toggle");
const exportPopover = document.getElementById("export-popover");
const exportFormat = document.getElementById("export-format");
const exportIncludeFilters = document.getElementById("export-include-filters");
const exportFilename = document.getElementById("export-filename");
const exportDownload = document.getElementById("export-download");
const exportContainer = document.getElementById("export-container");
const deleteProjectButton = document.getElementById("delete-project");

const DEFAULT_RICE = {
  reach: 3,
  impact: 3,
  confidence: 3,
  effort: 3,
};

const RICE_FIELDS = ["reach", "impact", "confidence", "effort"];
const PROJECT_COLORS = [
  "#0f766e",
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#f59e0b",
  "#16a34a",
  "#ea580c",
  "#14b8a6",
];

const PROJECT_ICONS = ["💡", "🚀", "🧠", "🛠️", "📌", "📚", "🌿", "🎯"];

let allIdeas = [];
let ideasCache = [];
let tagCatalog = new Map();
let selectedTags = new Set();
let currentQuery = "";
let projectsCache = [];
let currentProject = null;
let editing = null;
let toastTimer = null;
let searchTimer = null;
let exporting = false;
let selectedProjectColor = "";

function setStatus(text, tone = "neutral") {
  statusEl.textContent = text;
  statusEl.dataset.tone = tone;
}

function initProjectPickers() {
  if (!projectColorPicker || !projectIconSelect) return;

  PROJECT_COLORS.forEach((color) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "color-swatch";
    swatch.dataset.color = color;
    swatch.style.background = color;
    swatch.setAttribute("aria-label", `Color ${color}`);
    projectColorPicker.appendChild(swatch);
  });

  PROJECT_ICONS.forEach((icon) => {
    const option = document.createElement("option");
    option.value = icon;
    option.textContent = icon;
    projectIconSelect.appendChild(option);
  });

  projectColorPicker.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("color-swatch")) return;
    selectProjectColor(target.dataset.color || "");
  });

  selectProjectColor("");
}

function selectProjectColor(color) {
  selectedProjectColor = color === "auto" ? "" : color;
  if (projectColorInput) projectColorInput.value = selectedProjectColor;
  if (!projectColorPicker) return;
  projectColorPicker.querySelectorAll(".color-swatch").forEach((swatch) => {
    const isSelected = (swatch.dataset.color || "") === (selectedProjectColor || "auto");
    swatch.classList.toggle("is-selected", isSelected);
  });
}

function resetProjectForm() {
  if (!projectFormEl) return;
  projectFormEl.reset();
  if (projectIconSelect) projectIconSelect.value = "";
  selectProjectColor("");
}

function setViewProjects() {
  currentProject = null;
  projectViewEl.classList.remove("hidden");
  ideasViewEl.classList.add("hidden");
  searchArea.classList.add("hidden");
  formEl.classList.add("hidden");
  projectFormEl.classList.remove("hidden");
  exportContainer.classList.add("hidden");
  deleteProjectButton.classList.add("hidden");
  backButton.classList.add("hidden");
  mainTitle.textContent = "Proyectos";
  mainSubtitle.textContent = "Organiza tus ideas por proyecto.";
  updateCount(projectsCache.length, { singular: "proyecto", plural: "proyectos" });
  updateClearButton();
}

function setViewIdeas(project) {
  currentProject = project;
  projectViewEl.classList.add("hidden");
  ideasViewEl.classList.remove("hidden");
  searchArea.classList.remove("hidden");
  formEl.classList.remove("hidden");
  projectFormEl.classList.add("hidden");
  exportContainer.classList.remove("hidden");
  deleteProjectButton.classList.remove("hidden");
  backButton.classList.remove("hidden");
  mainTitle.textContent = project.name;
  mainSubtitle.textContent = project.description || "Ideas priorizadas para este proyecto.";
  exportFilename.value = getExportFilename(exportFormat.value || "json");
  updateClearButton();
}

function setFormError(message) {
  formErrorEl.textContent = message || "";
}

function setProjectError(message) {
  projectErrorEl.textContent = message || "";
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

function getTimestamp() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(
    date.getHours()
  )}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function getProjectSlug() {
  if (!currentProject) return "ideas";
  const slug = currentProject.name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "");
  return slug || "project";
}

function getExportFilename(format) {
  const base = `idea-forge-export-${getProjectSlug()}-${getTimestamp()}`;
  const extension = format === "csv" ? ".csv" : ".json";
  return `${base}${extension}`;
}

function setExportLoading(isLoading) {
  exporting = isLoading;
  exportDownload.disabled = isLoading;
  exportDownload.textContent = isLoading ? "Exportando..." : "Descargar";
}

function openExportPopover() {
  exportPopover.classList.add("export__popover--open");
  exportFormat.value = exportFormat.value || "json";
  if (!exportFilename.value) {
    exportFilename.value = getExportFilename(exportFormat.value);
  }
}

function closeExportPopover() {
  exportPopover.classList.remove("export__popover--open");
}

function escapeCsvValue(value) {
  const stringValue = String(value ?? "");
  if (stringValue.includes("\"")) {
    return `"${stringValue.replace(/\"/g, "\"\"")}"`;
  }
  if (/[,\n\r]/.test(stringValue)) {
    return `"${stringValue}"`;
  }
  return stringValue;
}

function ideasToCsv(ideas) {
  const columns = [
    "id",
    "projectId",
    "title",
    "description",
    "tags",
    "reach",
    "impact",
    "confidence",
    "effort",
    "score",
    "createdAt",
    "updatedAt",
  ];
  const header = columns.join(",");
  const rows = ideas.map((idea) =>
    columns
      .map((column) => {
        const value = column === "tags" ? normalizeTags(idea.tags).join(", ") : idea[column];
        return escapeCsvValue(value);
      })
      .join(",")
  );
  return [header, ...rows].join("\n");
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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

function updateCount(count, label) {
  const display = count === 1 ? label.singular : label.plural;
  countEl.textContent = `${count} ${display}`;
}

function updateClearButton() {
  if (!currentProject) {
    clearFiltersButton.disabled = true;
    return;
  }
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
    const res = await fetch(`/api/ideas/${idea.id}?project=${currentProject.id}`, {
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
  updateCount(ideas.length, { singular: "resultado", plural: "resultados" });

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

function renderProjects(projects) {
  projectListEl.innerHTML = "";
  updateCount(projects.length, { singular: "proyecto", plural: "proyectos" });

  if (projects.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No hay proyectos aún. Crea el primero.";
    projectListEl.appendChild(empty);
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";
    card.addEventListener("click", () => enterProject(project));

    const header = document.createElement("div");
    header.className = "project-card__header";

    const icon = document.createElement("div");
    icon.className = "project-card__icon";
    icon.style.background = project.color || "var(--accent)";
    icon.textContent = project.icon || project.name.slice(0, 2).toUpperCase();

    const title = document.createElement("div");
    title.innerHTML = `<strong>${project.name}</strong>`;

    header.appendChild(icon);
    header.appendChild(title);

    const desc = document.createElement("div");
    desc.className = "project-card__desc";
    desc.textContent = project.description || "Sin descripción";

    const meta = document.createElement("div");
    meta.className = "project-card__meta";
    const count = project.ideaCount ?? 0;
    meta.textContent = `${count} ${count === 1 ? "idea" : "ideas"}`;

    card.appendChild(header);
    card.appendChild(desc);
    card.appendChild(meta);

    projectListEl.appendChild(card);
  });
}

async function fetchProjects() {
  const res = await fetch("/api/projects");
  if (!res.ok) throw new Error("Failed to load projects");
  return res.json();
}

async function refreshProjects() {
  try {
    const projects = await fetchProjects();
    projectsCache = projects;
    renderProjects(projectsCache);
  } catch (err) {
    projectsCache = [];
    renderProjects(projectsCache);
  }
}

async function handleProjectDelete() {
  if (!currentProject) return;
  const confirmed = window.confirm(
    `¿Eliminar el proyecto "${currentProject.name}"? Esto borrará sus ideas.`
  );
  if (!confirmed) return;

  try {
    const res = await fetch(`/api/projects/${currentProject.id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "No se pudo eliminar el proyecto");
    }

    showToast("Proyecto eliminado", "success");
    await refreshProjects();
    exitProject();
  } catch (err) {
    showToast(err instanceof Error ? err.message : "Error eliminando proyecto", "error");
  }
}

function enterProject(project) {
  selectedTags.clear();
  currentQuery = "";
  searchInput.value = "";
  setViewIdeas(project);
  refreshAllIdeas().then(() => applyFilters());
}

function exitProject() {
  selectedTags.clear();
  currentQuery = "";
  searchInput.value = "";
  closeExportPopover();
  setViewProjects();
  refreshProjects();
}

async function fetchIdeas({ query = "", tags = [], projectId = "" } = {}) {
  const url = new URL("/api/ideas", window.location.origin);
  if (projectId) url.searchParams.set("project", projectId);
  if (query) url.searchParams.set("q", query);
  if (tags.length > 0) url.searchParams.set("tags", tags.join(","));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to load ideas");
  return res.json();
}

async function refreshAllIdeas() {
  if (!currentProject) {
    allIdeas = [];
    return;
  }
  const ideas = await fetchIdeas({ projectId: currentProject.id });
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

  if (!currentProject) {
    return;
  }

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
      projectId: currentProject.id,
    });
    ideasCache = ideas;
    renderIdeas(ideasCache, terms);
    setStatus("Synced", "ok");
  } catch (err) {
    setStatus("Error", "error");
    renderIdeas([], terms);
  }
}

async function exportIdeas() {
  if (exporting) return;
  setExportLoading(true);

  if (!currentProject) {
    showToast("Selecciona un proyecto primero.", "error");
    setExportLoading(false);
    return;
  }

  const includeFilters = exportIncludeFilters.checked;
  const format = exportFormat.value === "csv" ? "csv" : "json";
  const filename = exportFilename.value.trim() || getExportFilename(format);

  const query = includeFilters ? currentQuery : "";
  const tags = includeFilters ? Array.from(selectedTags) : [];

  try {
    const ideas = await fetchIdeas({ query, tags, projectId: currentProject.id });
    if (!ideas.length) {
      showToast("No hay resultados para exportar.", "error");
      return;
    }

    const content = format === "csv" ? ideasToCsv(ideas) : JSON.stringify(ideas, null, 2);
    const mimeType = format === "csv" ? "text/csv;charset=utf-8" : "application/json";
    triggerDownload(content, filename, mimeType);
    showToast(`Exportado ${ideas.length} ideas.`, "success");
    closeExportPopover();
  } catch (err) {
    showToast("No se pudo exportar.", "error");
  } finally {
    setExportLoading(false);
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

  if (!currentProject) {
    showToast("Selecciona un proyecto primero.", "error");
    return;
  }

  const formData = new FormData(formEl);
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const tagsRaw = String(formData.get("tags") || "").trim();

  try {
    if (!title) throw new Error("Title is required");

    const payload = {
      projectId: currentProject.id,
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

projectFormEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  setProjectError("");

  const name = projectNameInput.value.trim();
  const description = projectDescriptionInput.value.trim();
  const color = projectColorInput.value.trim();
  const icon = projectIconSelect.value.trim();

  try {
    if (!name) throw new Error("El nombre es requerido");

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: description || null,
        color: color || null,
        icon: icon || null,
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "No se pudo crear el proyecto");
    }

    const created = await res.json();
    resetProjectForm();
    await refreshProjects();
    enterProject(created);
  } catch (err) {
    setProjectError(err instanceof Error ? err.message : "Error inesperado");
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

exportToggle.addEventListener("click", () => {
  if (exportContainer.classList.contains("hidden")) return;
  if (exportPopover.classList.contains("export__popover--open")) {
    closeExportPopover();
  } else {
    openExportPopover();
  }
});

exportFormat.addEventListener("change", () => {
  exportFilename.value = getExportFilename(exportFormat.value);
});

exportDownload.addEventListener("click", exportIdeas);

document.addEventListener("click", (event) => {
  if (!exportPopover.classList.contains("export__popover--open")) return;
  if (exportPopover.contains(event.target) || exportToggle.contains(event.target)) return;
  closeExportPopover();
});

newProjectButton.addEventListener("click", () => {
  projectNameInput.focus();
});

backButton.addEventListener("click", () => {
  exitProject();
});

deleteProjectButton.addEventListener("click", () => {
  handleProjectDelete();
});

updateClearButton();
resetForm();
setViewProjects();
initProjectPickers();
refreshProjects();
