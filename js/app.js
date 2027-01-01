/* START: load sample data, connect URLs to controllers, show the first page. */
KC.seed = () => {
  KC.Models.User.seed();
  KC.Models.Product.seed();
  KC.Models.Group.seed();
  KC.Models.Request.seed();
};

document.addEventListener('DOMContentLoaded', () => {
  const C = KC.Controllers, R = KC.Core.Router;
  KC.seed();
  KC.Models.Group.releaseUnpaid();

  /* Shopping pages are for buyers. A logged-in seller goes to the dashboard instead. */
  const buyer = action => (p, q) => KC.Models.User.current()?.role === 'seller' ? location.replace('#/seller') : action(p, q);

  R.add('/', buyer(() => C.Home.index()));
  R.add('/shop', buyer((p, q) => C.Shop.index(p, q)));
  R.add('/product/:id', buyer((p, q) => C.Shop.show(p, q)));
  R.add('/groups', buyer(() => C.Group.index()));
  R.add('/group/:id', buyer((p, q) => C.Group.show(p, q)));
  R.add('/create', buyer((p, q) => C.Group.create(p, q)));
  R.add('/request', buyer(() => C.Request.index()));
  R.add('/cart', buyer(() => C.Checkout.cart()));
  R.add('/checkout', buyer(() => C.Checkout.index()));
  R.add('/order/:id', buyer(p => C.Checkout.done(p)));
  R.add('/orders', buyer(() => C.Checkout.orders()));
  R.add('/login', (p, q) => C.Account.login(p, q));
  R.add('/register', (p, q) => C.Account.register(p, q));
  R.add('/about', () => C.Page.about());
  R.add('/help', () => C.Page.help());
  R.add('/contact', () => C.Page.contact());
  R.add('/seller', (p, q) => C.Seller.index(p, q));
  R.add('/seller/:tab', (p, q) => C.Seller.index(p, q));

  C.App.start();
  R.start();
});
