const STORAGE_KEY = "gsLearningDashboardItems";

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
