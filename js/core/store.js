/* CORE: the "database". Wraps LocalStorage so that only models read or write data.
   If the browser blocks LocalStorage, data is kept in memory until the tab closes. */
KC.Core.Store = (() => {
  const PREFIX = 'koodicart.v1.';
  /* Who is logged in and the chosen area stay separate in each tab, so a customer and a seller can be open side by side */
  const OWN_TAB = ['session', 'location'];
  const memory = {};            // key -> { text: what was stored, value: the same, parsed }
  const unsaved = new Set();    // keys the browser refused to store
  const listeners = [];

  /* Shared data is checked against LocalStorage on every read, so a tab never saves an old copy over another tab's changes */
  function get(key, fallback) {
    const held = memory[key];
    if (held && (OWN_TAB.includes(key) || unsaved.has(key))) return held.value;
    try {
      const text = localStorage.getItem(PREFIX + key);
      if (held && held.text === text) return held.value;
      memory[key] = { text, value: text === null ? fallback : JSON.parse(text) };
    } catch (e) {
      if (!held) memory[key] = { text: null, value: fallback };
    }
    return memory[key].value;
  }

  function set(key, value) {
    const text = JSON.stringify(value);
    memory[key] = { text, value };
    try { localStorage.setItem(PREFIX + key, text); unsaved.delete(key); } catch (e) { unsaved.add(key); /* memory copy still works */ }
    listeners.forEach(fn => fn(key));
  }

  /* Remove all KoodiCart data and start again from the sample data. */
  function reset() {
    Object.keys(memory).forEach(k => delete memory[k]);
    unsaved.clear();
    try {
      Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k));
    } catch (e) { /* nothing saved */ }
  }

  /* Calls fn(key) when another tab changes saved data */
  const onOtherTab = fn => window.addEventListener('storage', e => { if (e.key && e.key.startsWith(PREFIX)) fn(e.key.slice(PREFIX.length)); });

  return { get, set, reset, onChange: fn => listeners.push(fn), onOtherTab };
})();
