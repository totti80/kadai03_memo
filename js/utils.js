const DEFAULT_CATEGORIES = [
  "HTML",
  "CSS",
  "JavaScript",
  "Git/GitHub",
  "PHP",
  "MySQL",
  "Laravel",
  "その他",
];

const DEFAULT_LEARNING_TYPES = [
  "講義",
  "発表/P2P",
  "G’s Leaning System",
  "自習",
  "MDN",
  "Udemy",
  "ChatGPT",
  "その他",
];

function generateId() {
  return `log-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeTags(text) {
  return text
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateStamp(date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function isSameDate(isoString, targetDate) {
  const date = new Date(isoString);
  return date.getFullYear() === targetDate.getFullYear()
    && date.getMonth() === targetDate.getMonth()
    && date.getDate() === targetDate.getDate();
}

function isInCurrentWeek(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() + diffToMonday);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  return date >= weekStart && date < weekEnd;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeResourceUrl(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";

  const normalizedSlashes = text.replaceAll("\\", "/");
  const lowerText = normalizedSlashes.toLowerCase();

  if (/^[a-z]:\//i.test(normalizedSlashes)) {
    return `file:///${normalizedSlashes}`;
  }

  if (lowerText.startsWith("file://")) {
    return normalizedSlashes;
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(normalizedSlashes)) {
    return normalizedSlashes;
  }

  if (normalizedSlashes.startsWith("//")) {
    return `file:${normalizedSlashes}`;
  }

  return normalizedSlashes;
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function buildCsv(items) {
  const header = [
    "登録日時",
    "更新日時",
    "タイトル",
    "URL",
    "学習カテゴリ",
    "学習タイプ",
    "タグ",
    "学習メモ",
    "学習時間",
    "理解度",
    "上部固定",
    "TODO",
    "予習待ち",
    "復習フラグ",
    "お気に入り",
  ];

  const rows = items.map((item) => [
    item.createdAt,
    item.updatedAt,
    item.title,
    item.url,
    item.category,
    item.type,
    item.tags.join(" / "),
    item.memo,
    item.studyTime,
    item.understanding,
    item.pinned ? "TRUE" : "FALSE",
    item.todo ? "TRUE" : "FALSE",
    item.preparation ? "TRUE" : "FALSE",
    item.review ? "TRUE" : "FALSE",
    item.favorite ? "TRUE" : "FALSE",
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");
}
