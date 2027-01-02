/* CONTROLLER: shared work for every page: showing a view, header, chatbot, login checks, timers. */
KC.Controllers.App = (() => {
  const M = KC.Models, Layout = KC.Views.Layout, Router = KC.Core.Router;
  let lastPath = null;

  function refreshHeader() {
    const user = M.User.current();
    Layout.header({ user, cartCount: M.Cart.count(user), unread: M.Order.unread(user), location: M.User.location(), path: Router.current().path });
  }

  /* Put a view on the page. A fresh element each time means old event listeners disappear with it. */
  function show(html, title, description) {
    const main = document.querySelector('#main'), page = document.createElement('div'), here = Router.current().full;
    page.className = 'page'; page.innerHTML = html;
    main.replaceChildren(page);
    document.title = title ? `${title} | KoodiCart` : 'KoodiCart | Group shopping in Sri Lanka';
    if (description) document.querySelector('meta[name="description"]').content = description;
    refreshHeader();
    if (lastPath !== here) {
      window.scrollTo(0, 0);
      KC.Views.Motion.enter(page);
      if (lastPath !== null) { const h1 = page.querySelector('h1'); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }
    }
    lastPath = here;
    return page;
  }

  /* Returns the user, or sends them to log in and back again */
  function requireUser(next = Router.current().full) {
    const user = M.User.current();
    if (!user) { Layout.toast('Log in to continue.'); Router.go('/login?next=' + encodeURIComponent(next)); }
    return user;
  }

  const shareUrl = path => location.href.split('#')[0] + '#' + path;
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); Layout.toast('Link copied.'); }
    catch (e) { Layout.toast('Copy is blocked in this browser. Copy the address bar instead.'); }
  }

  /* Update every countdown once a second. Redraw the page when one reaches zero. */
  function tick() {
    let ended = false;
    document.querySelectorAll('[data-ends]').forEach(el => {
      const text = KC.Core.Utils.countdown(+el.dataset.ends);
      if (text === 'Closed' && el.textContent !== 'Closed') ended = true;
      el.textContent = text;
    });
    if (ended && /^\/(group\/|groups|$)/.test(Router.current().path)) { M.Group.releaseUnpaid(); Router.dispatch(); }
  }

  /* Only pages that show order status are redrawn, so nothing being typed elsewhere is lost */
  const showsStatus = () => /^\/(orders|seller(\/(overview|orders))?)$/.test(Router.current().path);

  /* Delivery updates that happen by themselves */
  function deliver() {
    const moved = M.Order.autoAdvance();
    if (!moved.length) return;
    const user = M.User.current(), mine = user && moved.find(o => o.userId === user.id);
    if (mine) Layout.toast(`Order ${mine.id}: ${KC.Config.orderSteps[mine.step].toLowerCase()}.`);
    if (showsStatus()) Router.dispatch();
  }

  function start() {
    M.Order.autoAdvance();
    KC.Views.Motion.start();
    Layout.chat(M.Chat.suggestions);
    Layout.bind({
      search: q => Router.go('/shop?q=' + encodeURIComponent(q.trim())),
      place: id => { M.User.setLocation(id); Router.dispatch(); Layout.toast(`Showing groups near ${M.User.location().name}.`); },
      logout: () => { M.User.logout(); Router.go('/'); Layout.toast('You are logged out.'); },
      ask: text => { Layout.addChat('me', text); const r = M.Chat.reply(text); setTimeout(() => Layout.addChat('bot', r.text, r.link), 350); }
    });
    KC.Core.Store.onChange(refreshHeader);
    /* Another tab may have moved an order on before this tab's timer did */
    KC.Core.Store.onOtherTab(key => {
      refreshHeader();
      if (key === 'orders' && showsStatus()) Router.dispatch();
    });
    const user = M.User.current();
    if (user) M.Cart.adopt(user);
    setInterval(() => { tick(); deliver(); }, 1000);
  }

  return { start, show, requireUser, shareUrl, copy };
})();
