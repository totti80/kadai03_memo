let learningLogs = [];
let categories = [];
let learningTypes = [];

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  placeDashboardColumns();
  placeOptionPanels();
  cacheElements();
  categories = loadCategories();
  learningTypes = loadLearningTypes();
  setupSelectOptions();
  initializeSampleItemsIfEmpty();
  learningLogs = loadItems();
  bindEvents();
  render();
});

function placeDashboardColumns() {
  const layout = document.querySelector(".dashboard-layout");
  const summarySection = document.querySelector(".summary-section");
  const listSection = document.querySelector(".list-section");

  if (!layout || !summarySection || !listSection || document.querySelector(".dashboard-right")) return;

  const rightColumn = document.createElement("div");
  rightColumn.className = "dashboard-right";
  layout.appendChild(rightColumn);
  rightColumn.appendChild(summarySection);
  rightColumn.appendChild(listSection);
}

function placeOptionPanels() {
  const optionManager = document.querySelector(".option-manager");
  const optionPanels = optionManager ? optionManager.querySelectorAll(".option-panel") : [];
  const categoryLabel = document.getElementById("category")?.closest("label");
  const typeLabel = document.getElementById("type")?.closest("label");

  if (optionPanels.length < 2 || !categoryLabel || !typeLabel) return;

  optionPanels[0].classList.add("inline-option-panel");
  optionPanels[1].classList.add("inline-option-panel");
  setupCollapsibleOptionPanel(optionPanels[0], "学習カテゴリ管理");
  setupCollapsibleOptionPanel(optionPanels[1], "学習タイプ管理");
  categoryLabel.after(optionPanels[0]);
  typeLabel.after(optionPanels[1]);
  optionManager.remove();
}

function setupCollapsibleOptionPanel(panel, title) {
  const heading = panel.querySelector("h3");
  const content = document.createElement("div");
  const button = document.createElement("button");

  button.type = "button";
  button.className = "option-toggle";
  button.setAttribute("aria-expanded", "false");
  button.textContent = `${title}を開く`;

  content.className = "option-panel-content";
  content.hidden = true;

  [...panel.children].forEach((child) => {
    if (child !== heading) content.appendChild(child);
  });

  panel.innerHTML = "";
  panel.appendChild(button);
  panel.appendChild(content);

  button.addEventListener("click", () => {
    const willOpen = content.hidden;
    content.hidden = !willOpen;
    button.setAttribute("aria-expanded", String(willOpen));
    button.textContent = willOpen ? `${title}を閉じる` : `${title}を開く`;
  });
}

function cacheElements() {
  const ids = [
    "exportCsvButton",
    "clearAllButton",
    "formPanelToggle",
    "logForm",
    "editingId",
    "title",
    "url",
    "category",
    "type",
    "tags",
    "memo",
    "studyTime",
    "understanding",
    "pinned",
    "todo",
    "preparation",
    "review",
    "favorite",
    "newCategory",
    "addCategoryButton",
    "deleteCategorySelect",
    "deleteCategoryButton",
    "newType",
    "addTypeButton",
    "deleteTypeSelect",
    "deleteTypeButton",
    "formError",
    "formModeText",
    "saveButton",
    "cancelEditButton",
    "keywordSearch",
    "filterCategory",
    "filterType",
    "filterTodo",
    "filterPreparation",
    "filterReview",
    "filterFavorite",
    "sortOrder",
    "logList",
    "emptyMessage",
    "visibleCount",
    "totalCount",
    "weekStudyTime",
    "todoCount",
    "preparationCount",
    "reviewCount",
    "topCategory",
    "todoTitleList",
    "preparationTitleList",
    "reviewTitleList",
    "summaryMessage",
  ];

  ids.forEach((id) => {
    elements[id] = document.getElementById(id);
  });
}

function setupSelectOptions() {
  const selectedCategory = elements.category.value;
  const selectedType = elements.type.value;
  const selectedFilterCategory = elements.filterCategory.value;
  const selectedFilterType = elements.filterType.value;

  fillSelect(elements.category, categories);
  fillSelect(elements.type, learningTypes);
  fillSelect(elements.filterCategory, categories, "すべて");
  fillSelect(elements.filterType, learningTypes, "すべて");
  fillSelect(elements.deleteCategorySelect, categories);
  fillSelect(elements.deleteTypeSelect, learningTypes);

  restoreSelectValue(elements.category, selectedCategory);
  restoreSelectValue(elements.type, selectedType);
  restoreSelectValue(elements.filterCategory, selectedFilterCategory);
  restoreSelectValue(elements.filterType, selectedFilterType);
}

function fillSelect(selectElement, options, emptyLabel = "") {
  selectElement.innerHTML = "";

  if (emptyLabel) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = emptyLabel;
    selectElement.appendChild(option);
  }

  options.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectElement.appendChild(option);
  });
}

function restoreSelectValue(selectElement, value) {
  if (!value) return;
  if ([...selectElement.options].some((option) => option.value === value)) {
    selectElement.value = value;
  }
}

function bindEvents() {
  elements.formPanelToggle.addEventListener("click", toggleFormPanel);
  elements.logForm.addEventListener("submit", handleSubmit);
  elements.cancelEditButton.addEventListener("click", resetForm);
  elements.clearAllButton.addEventListener("click", handleClearAll);
  elements.exportCsvButton.addEventListener("click", handleCsvExport);
  elements.addCategoryButton.addEventListener("click", handleAddCategory);
  elements.deleteCategoryButton.addEventListener("click", handleDeleteCategory);
  elements.addTypeButton.addEventListener("click", handleAddType);
  elements.deleteTypeButton.addEventListener("click", handleDeleteType);

  [
    elements.keywordSearch,
    elements.filterCategory,
    elements.filterType,
    elements.filterTodo,
    elements.filterPreparation,
    elements.filterReview,
    elements.filterFavorite,
    elements.sortOrder,
  ].forEach((element) => {
    element.addEventListener("input", renderList);
    element.addEventListener("change", renderList);
  });
}

function toggleFormPanel() {
  const willOpen = elements.logForm.closest(".form-panel").classList.contains("is-closed");
  setFormPanelOpen(willOpen);
}

function setFormPanelOpen(isOpen) {
  const formPanel = elements.logForm.closest(".form-panel");
  formPanel.classList.toggle("is-closed", !isOpen);
  elements.formPanelToggle.setAttribute("aria-expanded", String(isOpen));
  elements.formPanelToggle.textContent = isOpen
    ? "− 学習ログ登録を閉じる"
    : "＋ 学習ログを登録する";
}

function handleAddCategory() {
  const value = elements.newCategory.value.trim();
  if (!value) {
    alert("追加するカテゴリ名を入力してください。");
    return;
  }
  if (categories.includes(value)) {
    alert("同じカテゴリがすでにあります。");
    return;
  }

  categories.push(value);
  saveCategories(categories);
  elements.newCategory.value = "";
  setupSelectOptions();
  renderSummary();
}

function handleDeleteCategory() {
  const value = elements.deleteCategorySelect.value;
  if (!value) return;
  if (categories.length <= 1) {
    alert("カテゴリは最低1件必要です。");
    return;
  }
  if (learningLogs.some((item) => item.category === value)) {
    alert("このカテゴリを使っている学習ログがあるため削除できません。");
    return;
  }
  if (!confirm(`カテゴリ「${value}」を削除しますか？`)) return;

  categories = categories.filter((category) => category !== value);
  saveCategories(categories);
  setupSelectOptions();
  render();
}

function handleAddType() {
  const value = elements.newType.value.trim();
  if (!value) {
    alert("追加するタイプ名を入力してください。");
    return;
  }
  if (learningTypes.includes(value)) {
    alert("同じタイプがすでにあります。");
    return;
  }

  learningTypes.push(value);
  saveLearningTypes(learningTypes);
  elements.newType.value = "";
  setupSelectOptions();
}

function handleDeleteType() {
  const value = elements.deleteTypeSelect.value;
  if (!value) return;
  if (learningTypes.length <= 1) {
    alert("タイプは最低1件必要です。");
    return;
  }
  if (learningLogs.some((item) => item.type === value)) {
    alert("このタイプを使っている学習ログがあるため削除できません。");
    return;
  }
  if (!confirm(`タイプ「${value}」を削除しますか？`)) return;

  learningTypes = learningTypes.filter((type) => type !== value);
  saveLearningTypes(learningTypes);
  setupSelectOptions();
  renderList();
}

function handleSubmit(event) {
  event.preventDefault();
  elements.formError.textContent = "";

  const title = elements.title.value.trim();
  const memo = elements.memo.value.trim();

  if (!title || !memo) {
    elements.formError.textContent = "タイトルと学習メモは必須です。";
    return;
  }

  const now = new Date().toISOString();
  const editingId = elements.editingId.value;
  const existingItem = learningLogs.find((item) => item.id === editingId);

  const item = {
    id: editingId || generateId(),
    title,
    url: elements.url.value.trim(),
    category: elements.category.value,
    type: elements.type.value,
    tags: normalizeTags(elements.tags.value),
    memo,
    studyTime: Number(elements.studyTime.value) || 0,
    understanding: Number(elements.understanding.value),
    pinned: elements.pinned.checked,
    todo: elements.todo.checked,
    preparation: elements.preparation.checked,
    review: elements.review.checked,
    favorite: elements.favorite.checked,
    createdAt: existingItem ? existingItem.createdAt : now,
    updatedAt: now,
  };

  if (editingId) {
    updateItem(item);
  } else {
    addItem(item);
  }

  learningLogs = loadItems();
  resetForm();
  setFormPanelOpen(false);
  render();
}

function resetForm() {
  elements.logForm.reset();
  elements.editingId.value = "";
  elements.studyTime.value = 30;
  elements.understanding.value = "";
  elements.formError.textContent = "";
  elements.formModeText.textContent = "";
  elements.saveButton.textContent = "登録する";
  elements.cancelEditButton.hidden = true;
}

function render() {
  renderSummary();
  renderList();
}

function renderSummary() {
  const total = learningLogs.length;
  const weekStudyTime = learningLogs
    .filter((item) => isInCurrentWeek(item.updatedAt || item.createdAt))
    .reduce((sum, item) => sum + Number(item.studyTime || 0), 0);
  const todoCount = learningLogs.filter((item) => item.todo).length;
  const preparationCount = learningLogs.filter((item) => item.preparation).length;
  const reviewCount = learningLogs.filter((item) => item.review).length;
  const counts = getCategoryCounts();
  const topCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  elements.totalCount.textContent = total;
  elements.weekStudyTime.textContent = weekStudyTime;
  elements.todoCount.textContent = todoCount;
  elements.preparationCount.textContent = preparationCount;
  elements.reviewCount.textContent = reviewCount;
  elements.topCategory.textContent = topCategory && topCategory[1] > 0 ? topCategory[0] : "-";
  elements.summaryMessage.textContent = total
    ? ""
    : "学習ログを登録すると、ここに集計が表示されます。";

  renderPendingTitleLists();
}

function getCategoryCounts() {
  const allCategories = [...new Set([...categories, ...learningLogs.map((item) => item.category)])];
  return allCategories.reduce((result, category) => {
    result[category] = learningLogs.filter((item) => item.category === category).length;
    return result;
  }, {});
}


function renderPendingTitleLists() {
  renderTitleList(
    elements.todoTitleList,
    learningLogs.filter((item) => item.todo),
    "TODOのログはありません。"
  );
  renderTitleList(
    elements.preparationTitleList,
    learningLogs.filter((item) => item.preparation),
    "予習待ちのログはありません。"
  );
  renderTitleList(
    elements.reviewTitleList,
    learningLogs.filter((item) => item.review),
    "復習待ちのログはありません。"
  );
}

function renderTitleList(listElement, items, emptyText) {
  const sortedItems = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (sortedItems.length === 0) {
    listElement.innerHTML = `<li class="empty-list-item">${escapeHtml(emptyText)}</li>`;
    return;
  }

  listElement.innerHTML = sortedItems
    .map((item) => `<li>${escapeHtml(item.title)}</li>`)
    .join("");
}

function renderList() {
  const visibleItems = getVisibleItems();
  elements.visibleCount.textContent = visibleItems.length;
  elements.emptyMessage.hidden = visibleItems.length > 0;

  elements.logList.innerHTML = visibleItems.map(createLogCardHtml).join("");
  elements.logList.querySelectorAll("[data-action='edit']").forEach((button) => {
    button.addEventListener("click", () => startEdit(button.dataset.id));
  });
  elements.logList.querySelectorAll("[data-action='delete']").forEach((button) => {
    button.addEventListener("click", () => handleDelete(button.dataset.id));
  });
  elements.logList.querySelectorAll("[data-action='copy-path']").forEach((button) => {
    button.addEventListener("click", () => handleCopyPath(button));
  });
}

function getVisibleItems() {
  const keyword = elements.keywordSearch.value.trim().toLowerCase();
  const category = elements.filterCategory.value;
  const type = elements.filterType.value;
  const todoOnly = elements.filterTodo.checked;
  const preparationOnly = elements.filterPreparation.checked;
  const reviewOnly = elements.filterReview.checked;
  const favoriteOnly = elements.filterFavorite.checked;

  return learningLogs
    .filter((item) => {
      const searchText = [
        item.title,
        item.url,
        item.memo,
        item.tags.join(" "),
      ].join(" ").toLowerCase();

      const matchesKeyword = !keyword || searchText.includes(keyword);
      const matchesCategory = !category || item.category === category;
      const matchesType = !type || item.type === type;
      const matchesTodo = !todoOnly || item.todo;
      const matchesPreparation = !preparationOnly || item.preparation;
      const matchesReview = !reviewOnly || item.review;
      const matchesFavorite = !favoriteOnly || item.favorite;

      return matchesKeyword
        && matchesCategory
        && matchesType
        && matchesTodo
        && matchesPreparation
        && matchesReview
        && matchesFavorite;
    })
    .sort(compareItems);
}

function compareItems(a, b) {
  const pinnedOrder = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
  if (pinnedOrder !== 0) return pinnedOrder;

  switch (elements.sortOrder.value) {
    case "oldest":
      return new Date(a.createdAt) - new Date(b.createdAt);
    case "understandingAsc":
      return a.understanding - b.understanding;
    case "understandingDesc":
      return b.understanding - a.understanding;
    case "studyTimeDesc":
      return b.studyTime - a.studyTime;
    case "favoriteDesc":
      return Number(b.favorite) - Number(a.favorite) || new Date(b.createdAt) - new Date(a.createdAt);
    case "categoryAsc":
      return a.category.localeCompare(b.category, "ja") || new Date(b.createdAt) - new Date(a.createdAt);
    case "titleAsc":
      return a.title.localeCompare(b.title, "ja");
    case "newest":
    default:
      return new Date(b.createdAt) - new Date(a.createdAt);
  }
}

function createLogCardHtml(item) {
  const tagsHtml = item.tags.length
    ? item.tags.map((tag) => `<span class="pill tag">#${escapeHtml(tag)}</span>`).join("")
    : `<span class="pill tag">タグなし</span>`;
  const titleHtml = createLogTitleHtml(item);
  const resourceActionHtml = createResourceActionHtml(item);

  return `
    <article class="log-card">
      <div class="log-card-header">
        <div>
          <span class="favorite-mark" aria-label="お気に入り">${item.favorite ? "★" : "☆"}</span>
          <h3 class="log-title">${titleHtml}</h3>
        </div>
        <div class="meta-list">
          ${item.pinned ? `<span class="pill pinned-pill">上部固定</span>` : ""}
          <span class="pill">${escapeHtml(item.category)}</span>
          <span class="pill">${escapeHtml(item.type)}</span>
          ${item.todo ? `<span class="pill todo-pill">TODO</span>` : ""}
          ${item.preparation ? `<span class="pill preparation-pill">予習</span>` : ""}
          ${item.review ? `<span class="pill">復習</span>` : ""}
        </div>
      </div>
      <div class="tag-list">${tagsHtml}</div>
      <p class="memo">${escapeHtml(item.memo)}</p>
      ${resourceActionHtml}
      <div class="detail-grid">
        <span>学習時間：${Number(item.studyTime || 0)}分</span>
        <span>理解度：${item.understanding ? `${Number(item.understanding)} / 5` : "-"}</span>
        <span>登録：${formatDateTime(item.createdAt)}</span>
        <span>更新：${formatDateTime(item.updatedAt)}</span>
      </div>
      <div class="card-actions">
        <button type="button" class="button button-secondary small-button" data-action="edit" data-id="${escapeHtml(item.id)}">編集</button>
        <button type="button" class="button button-danger small-button" data-action="delete" data-id="${escapeHtml(item.id)}">削除</button>
      </div>
    </article>
  `;
}

function createLogTitleHtml(item) {
  const value = String(item.url || "").trim();
  if (!isWebUrl(value)) return escapeHtml(item.title);

  return `<a class="log-title-link" href="${escapeHtml(value)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>`;
}

function createResourceActionHtml(item) {
  const value = String(item.url || "").trim();
  if (!value) return "";

  if (isWebUrl(value)) {
    return `
      <div class="resource-actions">
        <a class="button button-secondary small-button" href="${escapeHtml(value)}" target="_blank" rel="noopener noreferrer">開く</a>
      </div>
    `;
  }

  if (isLocalFilePath(value) || isLegacyFileUrl(value)) {
    return `
      <div class="resource-actions">
        <button type="button" class="button button-secondary small-button" data-action="copy-path" data-id="${escapeHtml(item.id)}">パスをコピー</button>
        <span class="copy-status" aria-live="polite"></span>
      </div>
    `;
  }

  return "";
}

function isWebUrl(value) {
  return /^https?:\/\//i.test(value);
}

function isLocalFilePath(value) {
  return /^[a-z]:[\\/]/i.test(value);
}

function isLegacyFileUrl(value) {
  return /^file:\/\/\//i.test(value);
}

function getCopyablePath(value) {
  const text = String(value || "").trim();
  if (!isLegacyFileUrl(text)) return text;

  const withoutScheme = text.replace(/^file:\/\/\//i, "");
  return decodeURIComponent(withoutScheme).replaceAll("/", "\\");
}

async function handleCopyPath(button) {
  const item = learningLogs.find((log) => log.id === button.dataset.id);
  const status = button.closest(".resource-actions")?.querySelector(".copy-status");
  if (!item || !status) return;

  try {
    await navigator.clipboard.writeText(getCopyablePath(item.url));
    status.textContent = "コピーしました";
  } catch (error) {
    status.textContent = "コピーできませんでした";
  }
}

function startEdit(id) {
  const item = learningLogs.find((log) => log.id === id);
  if (!item) return;

  elements.editingId.value = item.id;
  elements.title.value = item.title;
  elements.url.value = getCopyablePath(item.url);
  elements.category.value = item.category;
  elements.type.value = item.type;
  elements.tags.value = item.tags.join(", ");
  elements.memo.value = item.memo;
  elements.studyTime.value = item.studyTime;
  elements.understanding.value = item.understanding || "";
  elements.pinned.checked = Boolean(item.pinned);
  elements.todo.checked = Boolean(item.todo);
  elements.preparation.checked = Boolean(item.preparation);
  elements.review.checked = item.review;
  elements.favorite.checked = item.favorite;
  setFormPanelOpen(true);
  elements.formModeText.textContent = "編集中です。保存すると、この学習ログが更新されます。";
  elements.saveButton.textContent = "更新する";
  elements.cancelEditButton.hidden = false;
  elements.title.focus();
}

function handleDelete(id) {
  const item = learningLogs.find((log) => log.id === id);
  if (!item) return;

  if (!confirm(`「${item.title}」を削除しますか？`)) return;
  deleteItem(id);
  learningLogs = loadItems();
  render();
}

function handleClearAll() {
  if (learningLogs.length === 0) {
    alert("削除する学習ログがありません。");
    return;
  }

  if (!confirm("保存されている学習ログを全て削除しますか？\nこの操作は元に戻せません。")) return;
  clearItems();
  learningLogs = [];
  resetForm();
  render();
}

function handleCsvExport() {
  if (learningLogs.length === 0) {
    alert("CSV出力できる学習ログがありません。");
    return;
  }

  const csv = `\uFEFF${buildCsv(learningLogs)}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gs-learning-dashboard-${formatDateStamp()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
