/* CORE: maps the part of the URL after # to a controller action.
   Example: #/group/g1?qty=2 calls GroupController.show({ id: 'g1' }, { qty: '2' }) */
KC.Core.Router = (() => {
  const routes = [];

  function add(path, action) {
    const names = [];
    const pattern = new RegExp('^' + path.replace(/:(\w+)/g, (_, n) => (names.push(n), '([^/]+)')) + '$');
    routes.push({ pattern, names, action });
  }

  function current() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, search = ''] = hash.split('?');
    return { path, query: Object.fromEntries(new URLSearchParams(search)), full: hash };
  }

  function dispatch() {
    const { path, query } = current();
    for (const route of routes) {
      const match = path.match(route.pattern);
      if (match) {
        const params = {};
        route.names.forEach((n, i) => { params[n] = decodeURIComponent(match[i + 1]); });
        return route.action(params, query);
      }
    }
    KC.Controllers.Page.notFound();
  }

  function go(path) {
    if (location.hash === '#' + path) dispatch();
    else location.hash = path;
  }

  return { add, go, current, dispatch, start() { window.addEventListener('hashchange', dispatch); dispatch(); } };
})();
