/* VIEW: about, help, contact and not-found pages. */
KC.Views.Page = (() => {
  const P = KC.Views.Parts, { esc, money } = KC.Core.Utils, R = KC.Config.rules;

  const about = () => `<section class="about-top"><div class="wrap"><h1>Bigger orders, smaller prices, for ordinary shoppers</h1>
      <p>KoodiCart is a Sri Lankan group-buying marketplace. People who live near each other combine their orders for everyday products, and sellers give them the price that a bulk buyer would get.</p></div></section>
    <div class="wrap about">
      <section class="block two-col"><div><h2>Vision</h2><p>To make shopping together the most affordable way for every Sri Lankan community to buy what it needs.</p></div>
        <div><h2>Mission</h2><p>To connect nearby shoppers with trusted sellers, so that they can combine orders, unlock lower prices and share delivery.</p></div></section>
      <section class="block"><h2>Objectives</h2><ul class="ticks"><li>Lower the cost of groceries, household items and stationery through group prices.</li><li>Help shoppers find and join groups close to home.</li><li>Bring local sellers larger, more predictable orders.</li><li>Cut delivery cost by combining nearby orders.</li><li>Let customers ask for products and choose between seller offers.</li></ul></section>
      <section class="block"><h2>Who we serve</h2><dl class="who"><div><dt>University students</dt><dd>Share food and stationery costs with hostel and batch mates.</dd></div><div><dt>Families</dt><dd>Buy monthly groceries with neighbours.</dd></div><div><dt>Employees</dt><dd>Order with colleagues and collect near work.</dd></div><div><dt>Small businesses</dt><dd>Reach bulk prices without buying bulk alone.</dd></div></dl></section>
      <section class="block two-col"><div><h2>How we earn</h2><p>Sellers pay KoodiCart ${R.commissionPercent}% of each completed order. Shoppers pay no fee, and a group that does not fill costs nobody anything.</p></div>
        <div><h2>How we keep it fair</h2><p>We check sellers' business registration before marking them verified. Members pay only after the target is reached, and unpaid places are released after ${R.payWithinHours} hours.</p></div></section>
      <div class="actions block"><a class="btn" href="#/groups">See nearby groups</a><a class="btn quiet" href="#/register?role=seller">Sell on KoodiCart</a></div></div>`;

  const help = ({ faqs }) => `<div class="wrap">${P.pageHead('Help and support')}
      <div class="split wide-left"><section><h2>Common questions</h2><div class="faqs">${faqs.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}</div>
        <h2 class="gap">Delivery fees</h2><table><thead><tr><th>Order type</th><th>Home delivery</th><th>Pickup point</th></tr></thead><tbody><tr><td>On your own</td><td>${money(R.soloDelivery)}</td><td>Free</td></tr><tr><td>In a group</td><td>${money(R.groupDelivery)}, split between members</td><td>Free</td></tr></tbody></table></section>
      <aside><section class="act-panel"><h2>Ask Koodi</h2><p>Our automated helper can find groups, check prices and look up your order.</p><button class="btn" data-act="chat">Open chat</button></section>
        <form id="feedback" class="card-form" novalidate><h2>Give feedback</h2>${P.starInput()}${P.field({ name: 'name', label: 'Name' })}${P.field({ name: 'email', label: 'Email', type: 'email' })}${P.field({ name: 'message', label: 'What should we improve?', type: 'textarea', rows: 3 })}<button class="btn">Send feedback</button></form></aside></div></div>`;

  const contact = ({ user }) => { const c = KC.Config.contact; return `<div class="wrap">${P.pageHead('Contact us', 'We reply within one working day.')}
      <div class="split"><form id="contact" class="card-form" novalidate>${P.field({ name: 'name', label: 'Name', value: user ? user.name : '' })}${P.field({ name: 'email', label: 'Email', type: 'email', value: user ? user.email : '' })}
        ${P.field({ name: 'topic', label: 'Topic', options: [['order', 'An order'], ['group', 'A group'], ['seller', 'Selling on KoodiCart'], ['other', 'Something else']] })}${P.field({ name: 'message', label: 'Message', type: 'textarea', rows: 5 })}<button class="btn">Send message</button></form>
      <section class="reach"><h2>Visit or call</h2><p>${c.address}</p><p><a href="tel:${c.phone.replace(/\s/g, '')}">${c.phone}</a></p><p><a href="mailto:${c.email}">${c.email}</a></p>
        <h2>Opening hours</h2><dl class="sums">${c.hours.map(([d, t]) => `<dt>${d}</dt><dd>${t}</dd>`).join('')}</dl><h2>Follow us</h2><p class="share">${KC.Config.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' ')}</p></section></div></div>`; };

  const notFound = ({ title, text, link }) => `<div class="wrap">${P.empty(esc(title), esc(text), link)}</div>`;

  function bind(root, h) { P.onSubmit(root, '#contact, #feedback', h.send); }
  return { about, help, contact, notFound, bind };
})();
