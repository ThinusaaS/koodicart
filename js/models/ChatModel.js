/* MODEL: help content and the rule-based chatbot that answers from it and from live site data. */
KC.Models.Chat = (() => {
  const U = KC.Core.Utils, R = KC.Config.rules;

  const faqs = [
    { q: 'How does group buying work?', a: 'Join a group for a product, or start one. When the group reaches its target quantity, every member gets the group price and pays for their own share.', keys: ['how', 'work', 'group buying', 'koodi'] },
    { q: 'When do I pay?', a: `Only after your group reaches its target. You then have ${R.payWithinHours} hours to pay for your share by card or Apple Pay.`, keys: ['when', 'pay', 'payment', 'card', 'wallet'] },
    { q: 'What happens if my group does not reach its target?', a: 'The group closes when its timer ends and nobody is charged. You can start a new group or buy the item on your own at the normal price.', keys: ['fail', 'target', 'expire', 'close', 'not reach', 'timer'] },
    { q: 'What if someone joins but does not pay?', a: `Their place is released after ${R.payWithinHours} hours. Everyone who paid keeps the group price.`, keys: ['someone', 'does not pay', 'unpaid', 'refuse'] },
    { q: 'How much is delivery?', a: `Home delivery for items you buy alone is ${U.money(R.soloDelivery)}. A group order has one delivery of ${U.money(R.groupDelivery)} split equally between its members. Collecting from the pickup point is free.`, keys: ['delivery', 'deliver', 'shipping', 'pickup', 'fee', 'collect'] },
    { q: 'How are sellers verified?', a: 'New sellers send us their business registration and identity details. Until we have checked them, their products carry a "Verification pending" label.', keys: ['seller', 'verified', 'trust', 'safe', 'fake'] },
    { q: 'Can I leave a group?', a: 'Yes, at any time before the target is reached. Open the group and choose Leave group.', keys: ['leave', 'cancel', 'quit'] },
    { q: 'Can I ask for a product you do not list?', a: 'Yes. Post it on Request a product. Sellers reply with offers, and accepting one starts a group.', keys: ['request', 'not list', 'find', 'reverse', 'ask for'] }
  ];

  const suggestions = ['How does group buying work?', 'Groups near me', 'Where is my order?', 'How much is delivery?'];

  /* Returns { text, link? } */
  function reply(message) {
    const text = ' ' + message.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
    /* Whole words only, so "highest" is not read as "hi". A plural ending still matches. */
    const has = (...words) => words.some(w => new RegExp(` ${w}(s|es)? `).test(text));
    const user = KC.Models.User.current();

    if (has('near', 'nearby', 'nearest', 'around me')) {
      const g = KC.Models.Group.nearby(user)[0];
      return g
        ? { text: `The closest open group is ${g.product.name} at ${g.pickup}, ${g.area}, about ${g.distance.toFixed(1)} km from ${KC.Models.User.location().name}. ${U.plural(g.remaining, g.unit)} to go.`, link: ['Open this group', `#/group/${g.id}`] }
        : { text: 'There are no open groups right now. You can start the first one.', link: ['Start a group', '#/create'] };
    }
    if (has('track', 'tracking', 'my order', 'order status', 'where is')) {
      if (!user) return { text: 'Log in to see where your order is.', link: ['Log in', '#/login?next=/orders'] };
      const o = KC.Models.Order.forUser(user)[0];
      return o ? { text: `Order ${o.id} is: ${KC.Config.orderSteps[o.step]}.`, link: ['View my orders', '#/orders'] } : { text: 'You have not placed an order yet.', link: ['See nearby groups', '#/groups'] };
    }
    if (has('contact', 'phone', 'call', 'email', 'human', 'person')) return { text: `You can reach us on ${KC.Config.contact.phone} or ${KC.Config.contact.email}.`, link: ['Contact us', '#/contact'] };
    if (has('discount', 'discounted', 'offer', 'coupon', 'code', 'promo')) return { text: `Use code WELCOME5 at checkout for 5% off any order (up to Rs. 200).`, link: ['Shop products', '#/shop'] };

    /* A product name comes before general help */
    const stop = ['how', 'does', 'what', 'the', 'and', 'for', 'you', 'much', 'group', 'buy', 'price', 'have', 'can', 'want', 'pay', 'when', 'not'];
    const word = text.trim().split(/\s+/).find(w => w.length > 2 && !stop.includes(w) && KC.Models.Product.all().some(p => p.name.toLowerCase().split(/\W+/).some(n => n === w || n === w + 's')));
    if (word) {
      const p = KC.Models.Product.search({ q: word })[0];
      return { text: `${p.name} is ${U.money(p.price)}, or ${U.money(p.groupPrice)} each in a group of ${U.plural(p.target, p.unit)}.`, link: ['View product', `#/product/${p.id}`] };
    }
    const best = faqs.map(f => ({ f, score: f.keys.reduce((t, k) => t + (text.includes(' ' + k) ? k.length : 0), 0) })).sort((a, b) => b.score - a.score)[0];
    if (best.score) return { text: best.f.a };
    if (has('hi', 'hello', 'hey', 'ayubowan', 'vanakkam')) return { text: 'Hello. Ask me about groups, prices, delivery or your order.' };
    return { text: 'I can answer questions about groups, prices, payment, delivery and orders. For anything else, send us a message.', link: ['Contact us', '#/contact'] };
  }

  return { faqs, suggestions, reply };
})();
