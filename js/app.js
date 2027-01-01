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

  R.add('/', () => C.Home.index());
  R.add('/shop', (p, q) => C.Shop.index(p, q));
  R.add('/product/:id', (p, q) => C.Shop.show(p, q));
  R.add('/groups', () => C.Group.index());
  R.add('/group/:id', (p, q) => C.Group.show(p, q));
  R.add('/create', (p, q) => C.Group.create(p, q));
  R.add('/request', () => C.Request.index());
  R.add('/cart', () => C.Checkout.cart());
  R.add('/checkout', () => C.Checkout.index());
  R.add('/order/:id', p => C.Checkout.done(p));
  R.add('/orders', () => C.Checkout.orders());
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
