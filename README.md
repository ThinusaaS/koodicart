# KoodiCart

Shop Together. Save Together. A group-buying website prototype for Sri Lanka, built with HTML, CSS and JavaScript only.

## Open it

Double-click `index.html`. Nothing needs installing.

| Demo account | Email | Password |
|---|---|---|
| Customer | customer@koodicart.example | demo1234 |
| Seller | seller@koodicart.example | demo1234 |

Type these into the Log in page.

## Publish it for the assignment URL

GitHub Pages: create a repository, upload everything inside this folder (so `index.html` is at the top level), then open Settings, Pages, and deploy from the `main` branch. Netlify Drop also works: drag this folder onto the page.

## How MVC is used

| Layer | Folder | Job | Rule |
|---|---|---|---|
| Model | `js/models` | Data, prices, group rules, saving to LocalStorage | Never touches the page |
| View | `js/views`, `css` | Turns data into HTML and reports clicks | Never calls a model |
| Controller | `js/controllers` | Reads the model, shows the view, handles actions | Connects the two |
| Core | `js/core` | Router, storage and helpers | Shared by all layers |

What happens when someone clicks **Join group**:

1. `GroupView.js` reads the quantity and calls the controller's `join`.
2. `GroupController.js` checks that the user is logged in and calls the model.
3. `GroupModel.js` adds the member, checks the target and unlocks the group price.
4. The controller draws the view again with the new data.

The discount rule is `priceFor` in `js/models/GroupModel.js`.

## Assignment criteria

| Criterion | Where to show it |
|---|---|
| Company information | Home (About KoodiCart section) and About us |
| Products and services | Shop, product pages |
| Payment options | Checkout: card or Apple Pay, simulated |
| Advertising and digital marketing | Offer strip, discount code, WhatsApp and Facebook sharing, newsletter, search engine tags |
| Feedback and engagement | Reviews, ratings, feedback form, FAQs, Ask Koodi chatbot |
| Contact information | Contact page and footer |

## Five-minute demonstration

1. **Home:** click *Add a bag* twice. The price drops from Rs. 1,500 to Rs. 1,350.
2. Click *Join with 2 bags*, log in with the customer demo account, then *Join group*. The target is reached.
3. *Pay my share*, enter an address, then card `4242 4242 4242 4242`, expiry `12/29`, security code `123`, and pay. The total is Rs. 2,820: rice Rs. 2,700 plus a Rs. 120 delivery share.
4. **My orders:** use *Simulate next delivery step* until delivered, then write a review.
5. **Start a group**, then use *Simulate another shopper joining* on the group page.
6. **Seller:** log in with the seller demo account to edit prices, update orders and answer customer requests.

To show a failed payment, use a card number ending 0002: `4000 0000 0000 0002`.
Before presenting, clear the site data in your browser (DevTools > Application > Local storage) to start fresh.

