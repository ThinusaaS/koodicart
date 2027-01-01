/* CONTROLLER: seller dashboard. */
KC.Controllers.Seller = {
  index({ tab = 'overview' }, query) {
    const M = KC.Models, App = KC.Controllers.App, user = App.requireUser(), Router = KC.Core.Router, toast = KC.Views.Layout.toast;
    if (!user) return;
    if (user.role !== 'seller') return KC.Controllers.Page.notFound('Seller account needed', 'You are logged in as a customer. Log out, then log in with a seller account.', ['Go to the homepage', '#/']);
    if (!['overview', 'products', 'orders', 'requests'].includes(tab)) return KC.Controllers.Page.notFound();

    const sellerId = user.sellerId, own = M.Product.all().filter(p => p.sellerId === sellerId);
    const page = App.show(KC.Views.Seller.render({
      tab, sellerId, seller: M.Product.seller(sellerId), products: own, edit: own.find(p => p.id === query.edit),
      orders: M.Order.forSeller(sellerId), requests: M.Request.all(user), summary: M.Order.sellerSummary(sellerId)
    }), 'Seller dashboard');

    KC.Views.Seller.bind(page, {
      save(v, form) {
        const r = M.Product.save({ ...v, sellerId });
        if (r.errors) return KC.Views.Parts.showErrors(form, r.errors);
        toast(v.id ? 'Changes saved.' : 'Product added.'); Router.go('/seller/products');
      },
      verify() { M.Product.verifySeller(sellerId); toast('Your account is now verified (demo).'); Router.dispatch(); },
      remove(id) { M.Product.remove(id); toast('Product deleted.'); Router.dispatch(); },
      advance(id) { const o = M.Order.advance(id); toast(`${o.id}: ${KC.Config.orderSteps[o.step].toLowerCase()}.`); Router.dispatch(); },
      offer(id, v, form) {
        const r = M.Request.addOffer(id, sellerId, v);
        if (r.errors) return KC.Views.Parts.showErrors(form, r.errors);
        toast('Offer sent to the customer.'); Router.dispatch();
      }
    });
  }
};
