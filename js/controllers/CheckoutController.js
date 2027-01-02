/* CONTROLLER: cart, simulated payment, confirmation and order tracking. */
KC.Controllers.Checkout = {
  cart() {
    const M = KC.Models, user = M.User.current(), again = () => KC.Core.Router.dispatch();
    const page = KC.Controllers.App.show(KC.Views.Checkout.renderCart({ lines: M.Cart.lines(user), totals: M.Cart.totals(user), vouchers: M.Cart.vouchers(user) }), 'Cart');
    KC.Views.Checkout.bindCart(page, {
      qty(key, n) { M.Cart.setQty(key, n); again(); },
      remove(key) { M.Cart.remove(key); again(); },
      apply(code) {
        const r = M.Cart.applyCoupon(code, user);
        if (r.error) return r.error;
        KC.Views.Layout.toast('Voucher applied.'); again();
      },
      unapply() { M.Cart.removeCoupon(); again(); }
    });
  },

  index() {
    const M = KC.Models, App = KC.Controllers.App, user = App.requireUser();
    if (!user) return;
    const lines = M.Cart.lines(user);
    if (!lines.length) return KC.Core.Router.go('/cart');
    const page = App.show(KC.Views.Checkout.renderCheckout({ lines, user, totals: M.Cart.totals(user), vouchers: M.Cart.vouchers(user) }), 'Checkout');
    KC.Views.Checkout.bindCheckout(page, {
      totals: delivery => M.Cart.totals(user, delivery),
      vouchers: delivery => M.Cart.vouchers(user, delivery),
      apply(code, delivery) {
        const r = M.Cart.applyCoupon(code, user, delivery);
        if (r.ok) KC.Views.Layout.toast('Voucher applied.');
        return r;
      },
      unapply: () => M.Cart.removeCoupon(),
      async pay(v, form, busy, fail) {
        const errors = M.Order.validate(v);
        KC.Views.Parts.showErrors(form, errors);
        if (Object.keys(errors).length) return;
        const short = M.Order.stockProblem(user);     // check before any money would be taken
        if (short) return fail(short);
        busy(true);
        const approved = await M.Order.authorise(v);
        if (!page.isConnected) return;               // the shopper left the page while waiting
        busy(false);
        if (!approved) return fail('The card was declined and nothing was charged. Try another card or Apple Pay.');
        const order = M.Order.place(v, user);
        if (order && order.error) return fail(order.error);
        KC.Core.Router.go(order ? '/order/' + order.id : '/cart');
      }
    });
  },

  done({ id }) {
    const M = KC.Models, App = KC.Controllers.App, user = App.requireUser();
    if (!user) return;
    const order = M.Order.find(id);
    if (!order || order.userId !== user.id) return KC.Controllers.Page.notFound('Order not found', 'Check the order number in My orders.', ['My orders', '#/orders']);
    App.show(KC.Views.Checkout.renderDone(order), 'Order confirmed');
  },

  orders() {
    const M = KC.Models, App = KC.Controllers.App, user = App.requireUser();
    if (!user) return;
    M.Order.markSeen(user);
    const page = App.show(KC.Views.Checkout.renderOrders({ orders: M.Order.forUser(user), groups: M.Group.forUser(user).filter(g => !g.myPaid) }), 'My orders');
    KC.Views.Checkout.bindOrders(page, { advance(id) { const o = M.Order.advance(id); KC.Views.Layout.toast(`${o.id}: ${KC.Config.orderSteps[o.step].toLowerCase()}.`); KC.Core.Router.dispatch(); } });
  }
};
