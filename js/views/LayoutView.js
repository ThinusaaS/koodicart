/* VIEW: everything around the page: header, footer, chatbot, toast messages. */
KC.Views.Layout = (() => {
  const P = KC.Views.Parts, { esc } = KC.Core.Utils;
  const $ = s => document.querySelector(s);
  const NAV = [['/', 'Home'], ['/shop', 'Shop'], ['/groups', 'Nearby groups'], ['/create', 'Start a group'], ['/request', 'Request a product'], ['/about', 'About us'], ['/help', 'Help'], ['/contact', 'Contact']];

  /* Sellers get their own header: no shop, groups, search or cart */
  function sellerHeader({ user, path }) {
    const link = (to, text, here) => `<a href="#${to}" ${here ? 'aria-current="page"' : ''}>${text}</a>`;
    $('#header').innerHTML = `
      <div class="wrap bar">
        <a class="logo" href="#/seller" aria-label="KoodiCart seller dashboard"><img src="assets/images/logo.png" alt="" width="40" height="40"><span>KoodiCart</span></a>
        <span class="portal">Seller Centre</span>
        <span class="shop-name">${esc(user.name)}</span>
        <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
      </div>
      <nav id="menu" aria-label="Main"><div class="wrap">
        ${link('/seller', 'Dashboard', path.startsWith('/seller'))}${link('/help', 'Help', path === '/help')}${link('/contact', 'Contact', path === '/contact')}
        <span class="account"><button type="button" data-act="logout">Log out</button></span></div></nav>`;
  }

  function header({ user, cartCount, unread, location, path }) {
    const seller = user?.role === 'seller';
    document.body.classList.toggle('seller', seller);
    footer(seller);
    if (seller) return sellerHeader({ user, path });
    const account = user
      ? `<a class="bell" href="#/orders" aria-label="Notifications, ${unread} new">${P.icon('bell')}<span>Notifications</span>${unread ? `<b>${unread}</b>` : ''}</a><a href="#/orders">My orders</a><button type="button" data-act="logout">Log out ${esc(user.name.split(' ')[0])}</button>`
      : '<a href="#/login">Log in</a><a href="#/register">Create account</a>';
    $('#header').innerHTML = `
      <div class="offer-strip"><div class="wrap">Use code <strong>WELCOME5</strong> for 5% off on any order</div></div>
      <div class="wrap bar">
        <a class="logo" href="#/" aria-label="KoodiCart home"><img src="assets/images/logo.png" alt="" width="40" height="40"><span>KoodiCart</span></a>
        <form class="search" id="search" role="search"><input type="search" name="q" placeholder="Search rice, soap, books" aria-label="Search products"><button aria-label="Search">${P.icon('search')}</button></form>
        <label class="place">${P.icon('pin')}<span class="sr">Your location</span><select id="place">${KC.Config.locations.map(l => `<option value="${l.id}" ${l.id === location.id ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
        <a class="cart" href="#/cart" aria-label="Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}">${P.icon('cart')}<span>Cart</span>${cartCount ? `<b>${cartCount}</b>` : ''}</a>
        <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
      </div>
      <nav id="menu" aria-label="Main"><div class="wrap">
        ${NAV.map(([to, t]) => `<a href="#${to}" ${path === to ? 'aria-current="page"' : ''}>${t}</a>`).join('')}
        <span class="account">${account}</span></div></nav>`;
  }

  function footer(seller) {
    const c = KC.Config.contact;
    const links = seller
      ? `<div><h2>Seller Centre</h2><a href="#/seller">Overview</a><a href="#/seller/products">Products</a><a href="#/seller/orders">Orders</a><a href="#/seller/requests">Customer requests</a></div>
      <div><h2>Support</h2><a href="#/help">Help and FAQs</a><a href="#/contact">Contact us</a><a href="credits.html">Photo credits</a></div>`
      : `<div><h2>Shop</h2><a href="#/shop">All products</a><a href="#/groups">Nearby groups</a><a href="#/create">Start a group</a><a href="#/request">Request a product</a></div>
      <div><h2>Company</h2><a href="#/about">About us</a><a href="#/help">Help and FAQs</a><a href="#/contact">Contact us</a><a href="#/register?role=seller">Sell on KoodiCart</a><a href="credits.html">Photo credits</a></div>`;
    $('#footer').innerHTML = `<div class="wrap foot">
      <div><a class="logo" href="#/"><img src="assets/images/logo.png" alt="" width="40" height="40"><span>KoodiCart</span></a><p>${KC.Config.slogan}</p></div>
      ${links}
      <div><h2>Reach us</h2><p>${c.address}</p><p>${c.phone}</p><p>${c.email}</p><p class="social">${KC.Config.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p></div>
    </div>`;
  }

  function toast(text) {
    const box = $('#toast');
    box.textContent = text; box.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => box.classList.remove('show'), 4200);
  }

  /* ---- Chatbot ---- */
  function chat(suggestions) {
    $('#chat').innerHTML = `<button type="button" class="chat-open" aria-expanded="false" aria-controls="chat-box">${P.icon('chat')}<span>Ask Koodi</span></button>
      <section id="chat-box" class="chat-box" hidden aria-label="Chat with Koodi">
        <header><h2>Ask Koodi</h2><button type="button" data-act="chat-close" aria-label="Close chat">${P.icon('close')}</button></header>
        <div class="chat-log" aria-live="polite"><p class="bot">Hello, I'm Koodi, KoodiCart's automated helper. What do you need?</p></div>
        <div class="chat-quick">${suggestions.map(s => `<button type="button" data-ask="${esc(s)}">${esc(s)}</button>`).join('')}</div>
        <form class="chat-form"><input name="text" autocomplete="off" maxlength="200" placeholder="Type a question" aria-label="Your question"><button class="btn">Send</button></form></section>`;
  }
  function toggleChat(open) {
    $('#chat-box').hidden = !open;
    $('.chat-open').setAttribute('aria-expanded', open);
    document.body.classList.toggle('chatting', open);
    (open ? $('.chat-form input') : $('.chat-open')).focus();
  }
  function addChat(who, text, link) {
    const log = $('.chat-log');
    log.insertAdjacentHTML('beforeend', `<p class="${who}">${esc(text)}${link ? ` <a href="${esc(link[1])}">${esc(link[0])}</a>` : ''}</p>`);
    log.scrollTop = log.scrollHeight;
  }

  function bind(h) {
    P.onSubmit(document, '#search', v => h.search(v.q));
    P.on(document, 'change', '#place', el => h.place(el.value));
    P.on(document, 'click', '.menu-btn', el => { const open = $('#menu').classList.toggle('open'); el.setAttribute('aria-expanded', open); });
    P.on(document, 'click', '[data-act="logout"]', h.logout);
    P.on(document, 'click', '.chat-open, [data-act="chat"]', () => toggleChat(true));
    P.on(document, 'click', '[data-act="chat-close"]', () => toggleChat(false));
    P.on(document, 'keydown', '#chat-box', (el, e) => { if (e.key === 'Escape') toggleChat(false); });
    P.on(document, 'click', '[data-ask]', el => h.ask(el.dataset.ask));
    P.onSubmit(document, '.chat-form', (v, form) => { form.reset(); if (v.text.trim()) h.ask(v.text.trim()); });
    /* + and - buttons work the same everywhere */
    P.on(document, 'click', '[data-step]', el => {
      const box = el.closest('.stepper'), input = box.querySelector('input');
      input.value = Math.min(+box.dataset.max, Math.max(1, (parseInt(input.value) || 1) + +el.dataset.step));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  return { header, footer, toast, chat, addChat, bind };
})();
