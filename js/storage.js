const STORAGE_KEY = "gsLearningDashboardItems";
const CATEGORY_STORAGE_KEY = "gsLearningDashboardCategories";
const TYPE_STORAGE_KEY = "gsLearningDashboardTypes";

function initializeSampleItemsIfEmpty() {
  const rawItems = localStorage.getItem(STORAGE_KEY);

  if (rawItems) {
    try {
      const items = JSON.parse(rawItems);
      if (!Array.isArray(items) || items.length > 0) return;
    } catch (error) {
      console.error("localStorageの初期サンプル確認に失敗しました", error);
      return;
    }
  }

  const now = new Date();
  const sampleItems = [
    {
      title: "localStorageの基本",
      url: "https://developer.mozilla.org/ja/docs/Web/API/Window/localStorage",
      category: "JavaScript",
      type: "MDN",
      tags: ["localStorage", "JSON", "保存"],
      memo: "ブラウザにデータを保存する仕組み。JSON.stringifyとJSON.parseが重要。",
      studyTime: 30,
      understanding: 3,
      review: true,
      favorite: true,
    },
    {
      title: "GitHub Pagesでデプロイ",
      url: "https://docs.github.com/ja/pages",
      category: "Git/GitHub",
      type: "自習",
      tags: ["GitHub", "Pages", "デプロイ"],
      memo: "静的サイトを公開する方法。課題提出時の公開URL作成に使える。",
      studyTime: 20,
      understanding: 4,
      review: false,
      favorite: false,
    },
    {
      title: "G's課題アイデア整理",
      url: "",
      category: "その他",
      type: "ChatGPT",
      tags: ["ChatGPT", "アイデア", "課題"],
      memo: "AIと壁打ちしながら、学習ログダッシュボードの仕様を整理した。",
      studyTime: 25,
      understanding: 4,
      review: false,
      favorite: true,
    },
  ].map((item, index) => {
    const date = new Date(now);
    date.setMinutes(now.getMinutes() - index);
    const timestamp = date.toISOString();

    return {
      id: generateId(),
      ...item,
      pinned: false,
      todo: false,
      preparation: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  });

  saveItems(sampleItems);
}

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
