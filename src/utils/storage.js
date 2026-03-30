const STORAGE_KEY = "qa_testplan_history";
const MAX_ITEMS = 20;

export const saveToHistory = (plan, ticket, projectType) => {
  try {
    const history = loadHistory();
    const entry = {
      id: Date.now(),
      date: new Date().toLocaleString("es-AR"),
      ticket: ticket.slice(0, 120) + (ticket.length > 120 ? "..." : ""),
      projectType,
      summary: plan.summary,
      plan,
    };
    const updated = [entry, ...history].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const loadHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

export const deleteFromHistory = (id) => {
  try {
    const updated = loadHistory().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
  return [];
};
