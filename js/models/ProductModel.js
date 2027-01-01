/* MODEL: product catalogue, search, stock, sellers and reviews. */
KC.Models.Product = (() => {
  const S = KC.Core.Store, U = KC.Core.Utils;

  const raw = () => S.get('products', []);
  const seller = id => S.get('sellers', {})[id] || { name: 'Unknown seller', verified: false };
  /* DEMONSTRATION ONLY: a real site approves a seller on the server, after checking documents */
  const verifySeller = id => S.set('sellers', { ...S.get('sellers', {}), [id]: { ...seller(id), verified: true } });

  /* Adds calculated details that views need */
  function describe(p) {
    const list = reviews(p.id);
    return {
      ...p,
      seller: seller(p.sellerId),
      saving: p.price - p.groupPrice,
      percent: Math.round((p.price - p.groupPrice) / p.price * 100),
      reviewCount: list.length,
      rating: list.length ? list.reduce((t, r) => t + r.stars, 0) / list.length : 0
    };
  }

  const all = () => raw().filter(p => !p.removed).map(describe);
  const find = id => { const p = raw().find(x => x.id === id); return p ? describe(p) : null; };

  function search({ q = '', cat = '', sort = '', max = '', stock = '' } = {}) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = all().filter(p => {
      const text = `${p.name} ${p.category} ${p.description} ${p.seller.name}`.toLowerCase();
      return words.every(w => text.includes(w))
        && (!cat || p.category === cat)
        && (!max || p.groupPrice <= +max)
        && (!stock || p.stock > 0);
    });
    const sorts = {
      low: (a, b) => a.groupPrice - b.groupPrice,
      high: (a, b) => b.groupPrice - a.groupPrice,
      discount: (a, b) => b.percent - a.percent,
      rating: (a, b) => b.rating - a.rating
    };
    return sorts[sort] ? list.sort(sorts[sort]) : list;
  }

  /* Create (no id) or update a product. Returns { product } or { errors }. */
  function save(f) {
    const errors = {};
    const n = { price: +f.price, groupPrice: +f.groupPrice, target: +f.target, stock: +f.stock };
    if (f.name.trim().length < 3) errors.name = 'Enter a product name.';
    if (!(n.price > 0)) errors.price = 'Enter a price above 0.';
    if (!(n.groupPrice > 0 && n.groupPrice < n.price)) errors.groupPrice = 'The group price must be lower than the normal price.';
    if (!(Number.isInteger(n.target) && n.target >= 2 && n.target <= 100)) errors.target = 'Enter a whole number from 2 to 100.';
    if (!(Number.isInteger(n.stock) && n.stock >= 0)) errors.stock = 'Enter 0 or more.';
    if (Object.keys(errors).length) return { errors };

    const list = raw();
    const old = list.find(p => p.id === f.id);
    const product = {
      ...(old || { id: U.uid('p') }), ...n,
      name: f.name.trim(), category: f.category, unit: f.unit, image: f.image,
      description: f.description.trim() || f.name.trim(), sellerId: old ? old.sellerId : f.sellerId
    };
    S.set('products', old ? list.map(p => p.id === product.id ? product : p) : [product, ...list]);
    return { product: describe(product) };
  }

  /* Hidden rather than erased, so past orders and running groups still work */
  const remove = id => S.set('products', raw().map(p => p.id === id ? { ...p, removed: true } : p));
  const reduceStock = (id, qty) => S.set('products', raw().map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock - qty) } : p));

  /* ---- Reviews ---- */
  function reviews(productId) {
    return S.get('reviews', []).filter(r => !productId || r.productId === productId).sort((a, b) => b.at - a.at);
  }
  function addReview(productId, user, stars, text) {
    const errors = {};
    if (!(stars >= 1 && stars <= 5)) errors.stars = 'Choose a rating from 1 to 5 stars.';
    if (text.trim().length < 5) errors.text = 'Write a few words about the product.';
    if (Object.keys(errors).length) return { errors };
    const others = S.get('reviews', []).filter(r => !(r.productId === productId && r.userId === user.id));
    S.set('reviews', [...others, { productId, userId: user.id, name: user.name, stars, text: text.trim(), at: Date.now() }]);
    return { ok: true };
  }

  function seed() {
    if (S.get('products', null)) return;
    S.set('sellers', KC.Seed.sellers);
    S.set('products', KC.Seed.products);
    S.set('reviews', KC.Seed.reviews.map(([productId, name, stars, text, days]) =>
      ({ productId, name, stars, text, sample: true, at: Date.now() - days * 86400000 })));
  }

  return { seed, all, find, search, save, remove, reduceStock, reviews, addReview, seller, verifySeller };
})();
