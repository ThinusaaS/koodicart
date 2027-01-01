/* MODEL DATA: sample records loaded the first time the site opens.
   Prices, sellers, members and reviews are illustrative, not real. */
KC.Seed = {
  sellers: {
    s1: { name: 'Hill Country Grains', verified: true },
    s2: { name: 'Home Basket Supplies', verified: true },
    s3: { name: 'Campus Paper Store', verified: true }
  },

  /* price = normal price, groupPrice = price once the group holds `target` units */
  products: [
    ['nadu-rice', 'Nadu rice 5 kg', 'groceries', 's1', 1500, 1350, 10, 'bag', 140, 'Parboiled white nadu rice, cleaned and packed in a 5 kg bag. Cooks loose and separate, so it suits everyday rice and curry.'],
    ['red-lentils', 'Red lentils 1 kg', 'groceries', 's1', 340, 295, 20, 'pack', 210, 'Split red dhal that cooks in about 15 minutes. Sorted and sealed in a 1 kg pack.'],
    ['white-sugar', 'White sugar 1 kg', 'groceries', 's1', 260, 235, 20, 'pack', 300, 'Fine white sugar for tea, baking and sweets.'],
    ['coconut-oil', 'Coconut oil 1 litre', 'groceries', 's1', 980, 865, 12, 'bottle', 85, 'Filtered coconut oil in a 1 litre bottle with a screw cap. For tempering, frying and baking.'],
    ['ceylon-tea', 'Ceylon black tea 400 g', 'groceries', 's1', 1150, 990, 10, 'box', 95, 'Strong broken-leaf black tea in a 400 g carton. Works well for plain tea and milk tea.'],
    ['milk-powder', 'Milk powder 400 g', 'groceries', 's1', 1180, 1090, 12, 'pack', 60, 'Full cream milk powder in a sealed 400 g pack.'],
    ['washing-powder', 'Washing powder 1 kg', 'household', 's2', 620, 530, 12, 'box', 130, 'Everyday washing powder for hand washing and top-loading machines.'],
    ['dishwash-liquid', 'Dishwash liquid 500 ml', 'household', 's2', 390, 325, 15, 'bottle', 160, 'Lime dishwash liquid. A teaspoon is enough for a sink of dishes.'],
    ['bath-soap', 'Bath soap, pack of 4', 'household', 's2', 560, 475, 12, 'pack', 180, 'Four 100 g bars of mild bath soap.'],
    ['tissue-rolls', 'Toilet tissue, 10 rolls', 'household', 's2', 1250, 1050, 8, 'pack', 0, 'Ten soft two-ply rolls in one pack.'],
    ['led-bulb', 'LED bulb 9 W', 'household', 's2', 650, 540, 10, 'bulb', 75, 'Daylight 9 watt LED bulb with a pin-type base.'],
    ['exercise-books', 'Exercise books, set of 10', 'stationery', 's3', 1400, 1190, 10, 'set', 120, 'Ten single-ruled 120-page exercise books. One set covers most subjects for a term.'],
    ['a4-paper', 'A4 paper, 500 sheets', 'stationery', 's3', 2100, 1850, 8, 'ream', 9, 'White 80 gsm A4 paper for printing assignments, notes and reports.'],
    ['ballpoint-pens', 'Ballpoint pens, box of 20', 'stationery', 's3', 600, 480, 10, 'box', 240, 'Twenty ballpoint pens in blue, green and red with 0.7 mm tips.'],
    ['geometry-set', 'Geometry set', 'stationery', 's3', 750, 620, 10, 'set', 110, 'Set square, protractor, ruler and compass for school maths.']
  ].map(([id, name, category, sellerId, price, groupPrice, target, unit, stock, description]) =>
    ({ id, image: id, name, category, sellerId, price, groupPrice, target, unit, stock, description })),

  /* [id, product, area, pickup point, lat, lng, hours left, members [name, qty]] */
  groups: [
    ['g1', 'nadu-rice', 'Peradeniya', 'University main gate', 7.2590, 80.5970, 28, [['Nimal', 3], ['Fathima', 2], ['Kavin', 2], ['Tharushi', 1]]],
    ['g2', 'ceylon-tea', 'Kandy', 'Clock tower bus stop', 7.2925, 80.6370, 9, [['Dilini', 3], ['Suresh', 2], ['Amaya', 2]]],
    ['g3', 'exercise-books', 'Peradeniya', 'Gannoruwa junction', 7.2760, 80.5960, 52, [['Rizwan', 2], ['Ishara', 2]]],
    ['g4', 'washing-powder', 'Nugegoda', 'Supermarket junction', 6.8720, 79.8890, 20, [['Malini', 4], ['Pradeep', 3], ['Shifa', 2]]],
    ['g5', 'coconut-oil', 'Colombo', 'Town Hall bus stop', 6.9157, 79.8636, 33, [['Janaka', 3], ['Zainab', 3]]],
    ['g6', 'a4-paper', 'Homagama', 'Pitipana junction', 6.8210, 80.0400, 14, [['Sahan', 2], ['Yamuna', 3], ['Arjun', 1]]],
    ['g7', 'red-lentils', 'Kurunegala', 'Clock tower', 7.4870, 80.3650, 46, [['Chamari', 6], ['Lahiru', 5]]],
    ['g8', 'bath-soap', 'Galle', 'Main bus stand', 6.0330, 80.2150, 70, [['Nadeesha', 3], ['Imran', 2]]],
    ['g9', 'ballpoint-pens', 'Jaffna', 'Public library', 9.6620, 80.0120, 60, [['Vithya', 4], ['Kumaran', 2]]],
    ['g10', 'dishwash-liquid', 'Kandy', 'Katugastota bridge', 7.3230, 80.6230, -5, [['Hasini', 4], ['Roshan', 3]]]
  ],

  /* [product, name, stars, text, days ago] */
  reviews: [
    ['nadu-rice', 'Nimal', 5, 'Good clean rice. Four of us from the hostel ordered together and shared the lift home.', 12],
    ['nadu-rice', 'Fathima', 4, 'Rice was good and the price dropped as promised. Pickup was half an hour late.', 20],
    ['ceylon-tea', 'Dilini', 5, 'Strong tea and well packed. I start a group for this every month now.', 9],
    ['exercise-books', 'Ishara', 5, 'Bought for both my children with two neighbours. Much easier than carrying them from town.', 25],
    ['washing-powder', 'Malini', 4, 'Does the job. The group filled in one day.', 6],
    ['a4-paper', 'Sahan', 4, 'Final year project printing sorted. Paper does not jam.', 15],
    ['coconut-oil', 'Janaka', 5, 'Fresh smell and no leaks. Would buy again with the same group.', 18],
    ['ballpoint-pens', 'Vithya', 4, 'Shared one box between our study group.', 30]
  ],

  requests: [
    { id: 'r1', name: 'Amaya', item: 'Basmati rice 10 kg', category: 'groceries', details: 'For a small catering order. Any brand with long grains.', qty: 4, budget: 4200, area: 'Kandy', supporters: 6, hoursAgo: 20,
      offers: [{ sellerId: 's1', price: 4400, groupPrice: 3990, target: 12, note: 'Can deliver to Kandy within three days of the group filling.' }] },
    { id: 'r2', name: 'Arjun', item: 'Whiteboard markers, box of 12', category: 'stationery', details: 'Mixed colours for a tuition class.', qty: 3, budget: 900, area: 'Homagama', supporters: 3, hoursAgo: 44, offers: [] }
  ],

  /* Demo accounts used on the login screen */
  users: [
    { id: 'u-demo', name: 'Demo Customer', email: 'customer@koodicart.example', password: 'demo1234', mobile: '0770000000', area: 'peradeniya', role: 'customer' },
    { id: 'u-seller', name: 'Hill Country Grains', email: 'seller@koodicart.example', password: 'demo1234', mobile: '0770000001', area: 'kandy', role: 'seller', sellerId: 's1' }
  ]
};
