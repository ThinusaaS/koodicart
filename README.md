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
| Payment options | Checkout: card or digital wallet, simulated |
| Advertising and digital marketing | Offer strip, discount code, WhatsApp and Facebook sharing, newsletter, search engine tags |
| Feedback and engagement | Reviews, ratings, feedback form, FAQs, Ask Koodi chatbot |
| Contact information | Contact page and footer |

## Five-minute demonstration

1. **Home:** click *Add a bag* twice. The price drops from Rs. 1,500 to Rs. 1,350.
2. Click *Join with 2 bags*, log in with the customer demo account, then *Join group*. The target is reached.
3. *Pay my share*, enter an address, *Fill in test card*, and pay. The total is Rs. 2,820: rice Rs. 2,700 plus a Rs. 120 delivery share.
4. **My orders:** use *Simulate next delivery step* until delivered, then write a review.
5. **Start a group**, then use *Simulate another shopper joining* on the group page.
6. **Seller:** log in with the seller demo account to edit prices, update orders and answer customer requests.

To show a failed payment, use a card number ending 0002: `4000 0000 0000 0002`.
Before presenting, clear the site data in your browser (DevTools > Application > Local storage) to start fresh.

## Change before you submit

- `js/models/config.js`: address, phone, email, social media links and business rules. The current contact details are placeholders.
- `js/views/PageView.js`: vision, mission and objectives. Match them to your proposal and Business Model Canvas.
- `js/models/seed.js`: products, prices, groups and sample reviews.

## Limits to know for the Q&A

- Data is saved in one browser. Real shoppers on different devices would need a server and a shared database.
- Payments are simulated. A real site would use a licensed payment gateway.
- Passwords are checked in the browser for the demo only. A real site checks them on a server.
- Sample products, sellers and reviews are invented. The font is DM Sans (Open Font License, included). Product photos are from Wikimedia Commons under open licences; authors and licences are listed in `credits.html`, linked from the footer.
