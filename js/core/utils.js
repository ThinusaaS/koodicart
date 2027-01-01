/* CORE: small helpers shared by every layer. No business rules live here. */
window.KC = { Models: {}, Views: {}, Controllers: {}, Core: {} };

KC.Core.Utils = {
  /* Escape text before it goes into HTML. Every value a user can type passes through this. */
  esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },

  money(amount) {
    return 'Rs. ' + Math.round(amount).toLocaleString('en-US');
  },

  /* plural(2, 'bag') -> "2 bags" */
  plural(n, unit) {
    if (n === 1) return `1 ${unit}`;
    return `${n} ${/(x|s|sh|ch)$/.test(unit) ? unit + 'es' : unit + 's'}`;
  },

  date(ts) {
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  countdown(ts) {
    const s = Math.max(0, Math.floor((ts - Date.now()) / 1000));
    if (!s) return 'Closed';
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    const two = n => String(n).padStart(2, '0');
    return (d ? `${d}d ` : '') + `${two(h)}h ${two(m)}m ${two(s % 60)}s`;
  },

  /* Straight-line distance in km between two {lat, lng} points (haversine formula). */
  distanceKm(a, b) {
    const rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  },

  uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  isEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  /* Sri Lankan mobile: 07XXXXXXXX or +947XXXXXXXX */
  isMobile: v => /^(?:\+94|0)7\d{8}$/.test(String(v).replace(/[\s-]/g, ''))
};
