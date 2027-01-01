/* CORE: the "database". Wraps LocalStorage so that only models read or write data.
   If the browser blocks LocalStorage, data is kept in memory until the tab closes. */
KC.Core.Store = (() => {
  const PREFIX = 'koodicart.v1.';
  const memory = {};
  const listeners = [];

  function get(key, fallback) {
    if (key in memory) return memory[key];
    try {
      const raw = localStorage.getItem(PREFIX + key);
      memory[key] = raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      memory[key] = fallback;
    }
    return memory[key];
  }

  function set(key, value) {
    memory[key] = value;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* memory copy still works */ }
    listeners.forEach(fn => fn(key));
  }

  /* Remove all KoodiCart data and start again from the sample data. */
  function reset() {
    Object.keys(memory).forEach(k => delete memory[k]);
    try {
      Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k));
    } catch (e) { /* nothing saved */ }
  }

  return { get, set, reset, onChange: fn => listeners.push(fn) };
})();
