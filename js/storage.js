const STORAGE_KEY = "gsLearningDashboardItems";
const CATEGORY_STORAGE_KEY = "gsLearningDashboardCategories";
const TYPE_STORAGE_KEY = "gsLearningDashboardTypes";

function loadItems() {
  const rawItems = localStorage.getItem(STORAGE_KEY);
  if (!rawItems) return [];

  try {
    const items = JSON.parse(rawItems);
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("localStorageの読み込みに失敗しました", error);
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function addItem(item) {
  const items = loadItems();
  items.push(item);
  saveItems(items);
}

function updateItem(updatedItem) {
  const items = loadItems().map((item) => (
    item.id === updatedItem.id ? updatedItem : item
  ));
  saveItems(items);
}

function deleteItem(id) {
  const items = loadItems().filter((item) => item.id !== id);
  saveItems(items);
}

function clearItems() {
  localStorage.removeItem(STORAGE_KEY);
}

function loadCategories() {
  return loadOptionList(CATEGORY_STORAGE_KEY, DEFAULT_CATEGORIES);
}

function saveCategories(categories) {
  localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
}

function loadLearningTypes() {
  return loadOptionList(TYPE_STORAGE_KEY, DEFAULT_LEARNING_TYPES);
}

function saveLearningTypes(types) {
  localStorage.setItem(TYPE_STORAGE_KEY, JSON.stringify(types));
}

function loadOptionList(key, defaultValues) {
  const rawItems = localStorage.getItem(key);
  if (!rawItems) return [...defaultValues];

  try {
    const items = JSON.parse(rawItems);
    return Array.isArray(items) && items.length > 0 ? items : [...defaultValues];
  } catch (error) {
    console.error("選択肢の読み込みに失敗しました", error);
    return [...defaultValues];
  }
}
