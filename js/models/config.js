/* MODEL DATA: company details and business rules. Edit this file to change them everywhere on the site. */
KC.Config = {
  name: 'KoodiCart',
  slogan: 'Shop Together. Save Together.',

  /* PLACEHOLDER CONTACT DETAILS: replace with your team's real details before submission. */
  contact: {
    address: 'KoodiCart, 12 Sample Road, Peradeniya, Sri Lanka',
    phone: '+94 81 000 0000',
    email: 'hello@koodicart.example',
    hours: [['Monday to Friday', '8.30 am to 6.00 pm'], ['Saturday', '9.00 am to 1.00 pm'], ['Sunday and Poya days', 'Closed']]
  },
  /* Replace with the links to your own pages. */
  social: [['Facebook', 'https://www.facebook.com/'], ['Instagram', 'https://www.instagram.com/'], ['TikTok', 'https://www.tiktok.com/']],

  rules: {
    commissionPercent: 5,       // KoodiCart's fee on each paid order, taken from the seller
    payWithinHours: 24,         // time to pay after a group reaches its target
    soloDelivery: 350,          // home delivery for items bought individually
    groupDelivery: 600,         // one delivery per group, split between its members
    maxPerMember: 10,
    orderStepMinutes: 2         // demo: a paid order moves to its next delivery step after this long
  },

  coupons: {
    /* One voucher per order. Use amount (rupees), percent (with a max) or freeDelivery. */
    WELCOME5: { percent: 5, max: 200, min: 0, title: '5% OFF', label: 'Any order, up to Rs. 200 off' },
    TOGETHER100: { amount: 100, min: 1500, title: 'Rs. 100 OFF', label: 'Rs. 100 off orders of Rs. 1,500 or more' },
    SAVE10: { percent: 10, max: 400, min: 2500, title: '10% OFF', label: 'Orders of Rs. 2,500 or more, up to Rs. 400 off' },
    FREEDEL: { freeDelivery: true, min: 1000, title: 'FREE DELIVERY', label: 'Orders of Rs. 1,000 or more' }
  },

  categories: [
    { id: 'groceries', name: 'Groceries', image: 'red-lentils', blurb: 'Rice, dhal, sugar, tea and oil' },
    { id: 'household', name: 'Household', image: 'washing-powder', blurb: 'Cleaning, soap, paper and lighting' },
    { id: 'stationery', name: 'Stationery', image: 'ballpoint-pens', blurb: 'Books, pens and paper for the term' }
  ],

  locations: [
    { id: 'peradeniya', name: 'Peradeniya', lat: 7.2699, lng: 80.5938 },
    { id: 'kandy', name: 'Kandy', lat: 7.2906, lng: 80.6337 },
    { id: 'colombo', name: 'Colombo', lat: 6.9271, lng: 79.8612 },
    { id: 'nugegoda', name: 'Nugegoda', lat: 6.8649, lng: 79.8997 },
    { id: 'homagama', name: 'Homagama', lat: 6.8433, lng: 80.0032 },
    { id: 'kurunegala', name: 'Kurunegala', lat: 7.4863, lng: 80.3647 },
    { id: 'galle', name: 'Galle', lat: 6.0535, lng: 80.2210 },
    { id: 'jaffna', name: 'Jaffna', lat: 9.6615, lng: 80.0255 }
  ],

  orderSteps: ['Confirmed', 'Packed', 'On the way', 'Delivered']
};
