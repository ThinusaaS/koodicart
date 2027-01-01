/* VIEW: homepage. The hero is a working group: adding bags fills the meter and drops the price. */
KC.Views.Home = (() => {
  const P = KC.Views.Parts, { esc, money, plural } = KC.Core.Utils;

  function heroMeter(g, qty) {
    const filled = g.filled + qty, done = filled >= g.target || g.status === 'unlocked';
    const price = done ? g.groupPrice : g.price;
    return `${P.slots(g, qty)}
      <p class="hero-count">${done ? 'Target reached. Everyone pays the group price.' : `${filled} of ${plural(g.target, g.unit)}. ${g.target - filled} more to unlock the group price.`}</p>
      <div class="hero-price"><span class="big-price ${done ? 'unlocked' : ''}">${money(price)}</span><span>per ${esc(g.unit)}${done ? `, was <s>${money(g.price)}</s>` : ''}</span></div>
      <p class="hero-sum" aria-live="polite">${qty ? `Your ${plural(qty, g.unit)}: ${money(price * qty)}${done ? `. You save ${money((g.price - price) * qty)}` : ''}` : 'Add a bag to see what happens.'}</p>`;
  }

  /* The list is written twice so the loop has no gap. Screen readers hear it once. */
  const ticker = () => {
    const items = ['Pay only when the group is full', 'Free collection from pickup points', 'Share one delivery fee', 'Verified local sellers', 'Groups near you'];
    const list = hidden => items.map(t => `<li${hidden ? ' aria-hidden="true"' : ''}>${t}</li>`).join('');
    return `<div class="ticker"><ul>${list(false)}${list(true)}</ul></div>`;
  };

  function render({ hero, groups, trending, reviews, location }) {
    return `
    <section class="hero"><div class="bags" aria-hidden="true">${'<svg viewBox="0 0 24 28"><use href="#i-slot"/></svg>'.repeat(4)}</div><div class="wrap hero-grid">
      <div class="hero-text"><h1><span class="line">Shop together.</span> <span class="line accent">Save together.</span></h1>
        <p>Buy groceries, household items and stationery with people near you. When the group reaches its target, the price drops for everyone.</p>
        <div class="actions"><a class="btn lime" href="#/groups">Find a group near you</a><a class="btn ghost" href="#/create">Start a group</a></div></div>
      ${hero ? `<div class="hero-demo"><div class="hero-item">${P.img(hero.product)}<div><h2>${esc(hero.product.name)}</h2><p>${esc(hero.pickup)}, ${esc(hero.area)}</p></div></div>
        <div id="hero-meter">${heroMeter(hero, 0)}</div>
        <div class="hero-act"><button type="button" class="btn quiet" data-act="less" disabled>Remove</button><button type="button" class="btn quiet" data-act="more">Add a ${esc(hero.unit)}</button><a class="btn lime" id="hero-join" href="#/group/${esc(hero.id)}">Open this group</a></div></div>` : ''}
    </div></section>

    ${ticker()}

    <section class="wrap cats" aria-label="Product categories">${KC.Config.categories.map(c => `<a href="#/shop?cat=${c.id}"><img class="photo" src="assets/images/products/photos/${c.image}.jpg" alt="" width="92" height="92"><span><strong>${c.name}</strong>${c.blurb}</span></a>`).join('')}</section>

    <section class="wrap block company" id="company" aria-labelledby="company-title">
      <div class="company-intro"><img src="assets/images/logo-full.png" alt="KoodiCart logo" width="140" height="140"><div><p class="eyebrow">Company information</p><h2 id="company-title">About KoodiCart</h2><p class="lead">${esc(KC.Config.slogan)}</p></div></div>
      <div class="two-col"><div><h3>Who we are</h3><p>KoodiCart is a Sri Lankan online group-buying marketplace for groceries, household items and stationery. Shoppers who live, study or work near each other combine their orders in one group, and verified local sellers give that group the lower price a bulk buyer would get.</p></div>
        <div><h3>Why we started</h3><p>Prices for everyday goods keep rising, but bulk discounts only reach people who can afford to buy large amounts at once. KoodiCart lets ordinary shoppers buy their own share at the bulk price, and gives local sellers larger, more predictable orders.</p></div></div>
      <div class="two-col vm"><div><h3>Vision</h3><p>To make shopping together the most affordable way for every Sri Lankan community to buy what it needs.</p></div>
        <div><h3>Mission</h3><p>To connect nearby shoppers with trusted sellers, so that they can combine orders, unlock lower prices and share delivery.</p></div></div>
      <h3>Business objectives</h3><ul class="ticks"><li>Lower the cost of groceries, household items and stationery through group prices.</li><li>Help shoppers find and join groups close to home.</li><li>Bring local sellers larger, more predictable orders.</li><li>Cut delivery cost by combining nearby orders.</li><li>Let customers request products and choose between seller offers.</li></ul>
      <h3>Our online value proposition</h3><dl class="who"><div><dt>Bulk prices without bulk buying</dt><dd>Buy just your own share and still pay the lower group price.</dd></div><div><dt>No risk</dt><dd>You pay only after the group reaches its target. A group that does not fill costs nothing.</dd></div><div><dt>Cheaper delivery</dt><dd>Collect free from a pickup point, or split one delivery fee with your group.</dd></div><div><dt>Trusted sellers</dt><dd>Sellers are checked for business registration before they are marked verified.</dd></div></dl>
      <h3>Target customers</h3><dl class="who"><div><dt>University students</dt><dd>Share food and stationery costs with hostel and batch mates.</dd></div><div><dt>Families</dt><dd>Buy monthly groceries with neighbours.</dd></div><div><dt>Employees</dt><dd>Order with colleagues and collect near work.</dd></div><div><dt>Small businesses</dt><dd>Reach bulk prices without buying bulk alone.</dd></div></dl>
      <div class="actions"><a class="btn quiet" href="#/about">Read more about us</a></div></section>

    <section class="wrap block"><div class="head"><h2>Groups closest to ${esc(location.name)}</h2><a href="#/groups">See all groups</a></div>
      <ul class="group-list">${groups.map(P.groupRow).join('')}</ul></section>

    <section class="how"><div class="wrap"><h2>How KoodiCart works</h2><ol>
      <li><h3>Select</h3><p>Pick a product and compare the normal price with the group price.</p></li>
      <li><h3>Join</h3><p>Join a group nearby, or start one and invite friends on WhatsApp.</p></li>
      <li><h3>Save</h3><p>When the target is reached, pay for your own share at the group price.</p></li>
      <li><h3>Receive</h3><p>Collect free from the pickup point, or split one delivery fee.</p></li></ol></div></section>

    <section class="wrap block"><div class="head"><h2>Biggest group discounts</h2><a href="#/shop?sort=discount">See all products</a></div>
      <ul class="product-grid">${trending.map(P.productTile).join('')}</ul></section>

    <section class="wrap block"><div class="ask"><div><h2>Can't find what you need?</h2><p>Tell us the product and the price you have in mind. Sellers send you their offers, and the one you accept becomes a new group.</p></div><a class="btn" href="#/request">Request a product</a></div></section>

    <section class="wrap block"><h2>What shoppers say</h2><ul class="reviews">${reviews.map(r => P.review(r, r.productName)).join('')}</ul></section>

    <section class="news"><div class="wrap"><div><h2>Weekly group deals by email</h2><p>One email each Friday with the groups closest to filling.</p></div>
      <form id="newsletter" novalidate>${P.field({ name: 'email', label: 'Email address', type: 'email', attrs: 'autocomplete="email"' })}<button class="btn lime">Subscribe</button></form></div></section>`;
  }

  function bind(root, h) {
    let qty = 0;
    const max = KC.Config.rules.maxPerMember;
    const update = d => {
      qty = Math.min(max, Math.max(0, qty + d));
      root.querySelector('#hero-meter').innerHTML = heroMeter(h.hero, qty);
      root.querySelector('[data-act="less"]').disabled = qty === 0;
      root.querySelector('[data-act="more"]').disabled = qty === max;
      const join = root.querySelector('#hero-join');
      join.textContent = qty ? `Join with ${plural(qty, h.hero.unit)}` : 'Open this group';
      join.href = `#/group/${h.hero.id}${qty ? '?qty=' + qty : ''}`;
    };
    P.on(root, 'click', '[data-act="more"]', () => update(1));
    P.on(root, 'click', '[data-act="less"]', () => update(-1));
    P.onSubmit(root, '#newsletter', h.subscribe);
  }
  return { render, bind };
})();
