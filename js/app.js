let learningLogs = [];

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  setupSelectOptions();
  learningLogs = loadItems();
  bindEvents();
  render();
});

function cacheElements() {
  const ids = [
    "exportCsvButton",
    "clearAllButton",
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
    "review",
    "favorite",
    "formError",
    "formModeText",
    "saveButton",
    "cancelEditButton",
    "keywordSearch",
    "tagSearch",
    "filterCategory",
    "filterType",
    "filterReview",
    "filterFavorite",
    "sortOrder",
    "logList",
    "emptyMessage",
    "visibleCount",
    "totalCount",
    "totalStudyTime",
    "weekStudyTime",
    "reviewCount",
    "favoriteCount",
    "averageUnderstanding",
    "topCategory",
    "weekTimeChart",
    "summaryMessage",
  ];

  ids.forEach((id) => {
    elements[id] = document.getElementById(id);
  });
}

function setupSelectOptions() {
  fillSelect(elements.category, CATEGORIES);
  fillSelect(elements.type, LEARNING_TYPES);
  fillSelect(elements.filterCategory, CATEGORIES, "すべて");
  fillSelect(elements.filterType, LEARNING_TYPES, "すべて");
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

function bindEvents() {
  elements.logForm.addEventListener("submit", handleSubmit);
  elements.cancelEditButton.addEventListener("click", resetForm);
  elements.clearAllButton.addEventListener("click", handleClearAll);
  elements.exportCsvButton.addEventListener("click", handleCsvExport);

  [
    elements.keywordSearch,
    elements.tagSearch,
    elements.filterCategory,
    elements.filterType,
    elements.filterReview,
    elements.filterFavorite,
    elements.sortOrder,
  ].forEach((element) => {
    element.addEventListener("input", renderList);
    element.addEventListener("change", renderList);
  });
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
  render();
}

function resetForm() {
  elements.logForm.reset();
  elements.editingId.value = "";
  elements.studyTime.value = 30;
  elements.understanding.value = 3;
  elements.formError.textContent = "";
  elements.formModeText.textContent = "気づいたことを小さく残して、あとで見返せる形にします。";
  elements.saveButton.textContent = "登録する";
  elements.cancelEditButton.hidden = true;
}

function render() {
  renderSummary();
  renderList();
}

function renderSummary() {
  const total = learningLogs.length;
  const totalStudyTime = learningLogs.reduce((sum, item) => sum + Number(item.studyTime || 0), 0);
  const weekStudyTime = learningLogs
    .filter((item) => isInCurrentWeek(item.createdAt))
    .reduce((sum, item) => sum + Number(item.studyTime || 0), 0);
  const reviewCount = learningLogs.filter((item) => item.review).length;
  const favoriteCount = learningLogs.filter((item) => item.favorite).length;
  const average = total
    ? learningLogs.reduce((sum, item) => sum + Number(item.understanding || 0), 0) / total
    : 0;
  const counts = getCategoryCounts();
  const topCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  elements.totalCount.textContent = total;
  elements.totalStudyTime.textContent = totalStudyTime;
  elements.weekStudyTime.textContent = weekStudyTime;
  elements.reviewCount.textContent = reviewCount;
  elements.favoriteCount.textContent = favoriteCount;
  elements.averageUnderstanding.textContent = average.toFixed(1);
  elements.topCategory.textContent = topCategory && topCategory[1] > 0 ? topCategory[0] : "-";
  elements.summaryMessage.textContent = total
    ? "保存済みの学習ログを集計しています。"
    : "学習ログを登録すると、ここに集計が表示されます。";

  renderWeekTimeChart();
}

function getCategoryCounts() {
  return CATEGORIES.reduce((result, category) => {
    result[category] = learningLogs.filter((item) => item.category === category).length;
    return result;
  }, {});
}

function renderWeekTimeChart() {
  const weekData = getCurrentWeekCategoryStudyTimes();
  const maxMinutes = Math.max(...weekData.map((category) => category.minutes), 1);

  elements.weekTimeChart.innerHTML = weekData.map((category) => {
    const width = category.minutes === 0 ? 0 : Math.max((category.minutes / maxMinutes) * 100, 4);
    return `
      <div class="bar-row">
        <span class="bar-label">${escapeHtml(category.label)}</span>
        <div class="bar-track" aria-label="${escapeHtml(category.label)} ${category.minutes}分">
          <div class="bar-fill" style="width: ${width}%"></div>
        </div>
        <span class="bar-value">${category.minutes}分</span>
      </div>
    `;
  }).join("");
}

function getCurrentWeekCategoryStudyTimes() {
  return CATEGORIES.map((category) => {
    const minutes = learningLogs
      .filter((item) => item.category === category && isInCurrentWeek(item.createdAt))
      .reduce((sum, item) => sum + Number(item.studyTime || 0), 0);

    return { label: category, minutes };
  });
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
}

function getVisibleItems() {
  const keyword = elements.keywordSearch.value.trim().toLowerCase();
  const tagKeyword = elements.tagSearch.value.trim().toLowerCase();
  const category = elements.filterCategory.value;
  const type = elements.filterType.value;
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
      const matchesTag = !tagKeyword || item.tags.some((tag) => tag.toLowerCase().includes(tagKeyword));
      const matchesCategory = !category || item.category === category;
      const matchesType = !type || item.type === type;
      const matchesReview = !reviewOnly || item.review;
      const matchesFavorite = !favoriteOnly || item.favorite;

      return matchesKeyword
        && matchesTag
        && matchesCategory
        && matchesType
        && matchesReview
        && matchesFavorite;
    })
    .sort(compareItems);
}

function compareItems(a, b) {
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
  const urlHtml = item.url
    ? `<a class="log-url" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.url)}</a>`
    : `<span class="log-url">URLなし</span>`;

  const tagsHtml = item.tags.length
    ? item.tags.map((tag) => `<span class="pill tag">#${escapeHtml(tag)}</span>`).join("")
    : `<span class="pill tag">タグなし</span>`;

  return `
    <article class="log-card">
      <div class="log-card-header">
        <div>
          <span class="favorite-mark" aria-label="お気に入り">${item.favorite ? "★" : "☆"}</span>
          <h3 class="log-title">${escapeHtml(item.title)}</h3>
        </div>
        <div class="meta-list">
          <span class="pill">${escapeHtml(item.category)}</span>
          <span class="pill">${escapeHtml(item.type)}</span>
          ${item.review ? `<span class="pill">復習</span>` : ""}
        </div>
      </div>
      ${urlHtml}
      <div class="tag-list">${tagsHtml}</div>
      <p class="memo">${escapeHtml(item.memo)}</p>
      <div class="detail-grid">
        <span>学習時間：${Number(item.studyTime || 0)}分</span>
        <span>理解度：${Number(item.understanding || 0)} / 5</span>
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

function startEdit(id) {
  const item = learningLogs.find((log) => log.id === id);
  if (!item) return;

  elements.editingId.value = item.id;
  elements.title.value = item.title;
  elements.url.value = item.url;
  elements.category.value = item.category;
  elements.type.value = item.type;
  elements.tags.value = item.tags.join(", ");
  elements.memo.value = item.memo;
  elements.studyTime.value = item.studyTime;
  elements.understanding.value = item.understanding;
  elements.review.checked = item.review;
  elements.favorite.checked = item.favorite;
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

  if (!confirm("すべての学習ログを削除しますか？この操作は元に戻せません。")) return;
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
  link.download = "gs-learning-dashboard.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
