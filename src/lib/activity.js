const activityKey = (userId) => `xenon.activity.${userId || "guest"}`;

export const dayKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export function recordActivity(userId, area) {
  try {
    const key = activityKey(userId);
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    const history = parsed && typeof parsed === "object" ? parsed : {};
    const today = dayKey();
    const entry = history[today] || { total: 0 };

    entry.total = (entry.total || 0) + 1;
    if (area) entry[area] = (entry[area] || 0) + 1;
    history[today] = entry;

    window.localStorage.setItem(key, JSON.stringify(history));
  } catch {
    /* storage unavailable */
  }
}

export function readActivity(userId) {
  try {
    const raw = window.localStorage.getItem(activityKey(userId));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
