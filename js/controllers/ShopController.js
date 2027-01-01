/* CONTROLLER: catalogue and product details. */
KC.Controllers.Shop = {
  index(params, query) {
    const filters = { q: '', cat: '', max: '', sort: '', stock: '', ...query };
    const page = KC.Controllers.App.show(KC.Views.Shop.render({ list: KC.Models.Product.search(filters), filters }), 'Shop', 'Compare normal and group prices on groceries, household items and stationery.');
    KC.Views.Shop.bind(page, { filter: f => KC.Models.Product.search(f) });
  },

  show({ id }, query) {
    const M = KC.Models, App = KC.Controllers.App, user = M.User.current(), p = M.Product.find(id);
    if (!p || p.removed) return KC.Controllers.Page.notFound('Product not found', 'The seller may have removed it.', ['Browse products', '#/shop']);
    const page = App.show(KC.Views.Shop.renderProduct({
      p, groups: M.Group.forProduct(id, user), reviews: M.Product.reviews(id), canReview: M.Order.hasReceived(user, id), shareUrl: App.shareUrl('/product/' + id)
    }), p.name, p.description);
    if (query.review) page.querySelector('#reviews').scrollIntoView();
    KC.Views.Shop.bindProduct(page, {
      copy: App.copy,
      buy(qty) {
        const r = M.Cart.addItem(id, qty);
        KC.Views.Layout.toast(r.error || `Added to cart. You have ${KC.Core.Utils.plural(r.qty, p.unit)}.`);
      },
      review(v, form) {
        const r = M.Product.addReview(id, user, +v.stars, v.text);
        if (r.errors) return KC.Views.Parts.showErrors(form, r.errors);
        KC.Views.Layout.toast('Review posted.'); KC.Core.Router.dispatch();
      }
    });
  }
};
