// Fake KitchenSmith data, shaped exactly as docs/WEBSOCKET.md says. Fake recipe names only.

function photo(seed, label) {
  const hue = (seed * 47) % 360;
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><rect width='600' height='400' fill='hsl(" +
    hue + ",45%,55%)'/><circle cx='300' cy='200' r='120' fill='hsl(" + ((hue + 40) % 360) +
    ",50%,70%)'/><text x='300' y='215' font-size='40' text-anchor='middle' fill='white' font-family='sans-serif'>" +
    label + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const ROAST = {
  id: 1, recipe_uuid: 'uuid-1', name: 'Roast Chicken with Lemon and Garlic', category: 'Main dish', subcategory: 'Chicken',
  rating: 5, tags: ['family', 'sunday'], cookbook: 'Weeknight Classics', author: 'Test Kitchen', source_url: 'https://example.com/roast-chicken',
  servings: '4', servings_unit: 'servings', can_scale: true, oven: '425 F',
  notes: ['Leftovers make a good soup.', 'Save the bones for stock.'],
  ingredients: [
    ['1', null, 'whole chicken', '1 whole chicken (4 lb)'], ['2', 'tbsp', 'butter', '2 tbsp butter, soft'], ['1', null, 'lemon', '1 lemon, halved'],
    ['4', null, 'garlic cloves', '4 garlic cloves'], ['1', 'tsp', 'salt', '1 tsp salt'], ['1/2', 'tsp', 'pepper', '1/2 tsp pepper'],
    ['4', 'sprigs', 'thyme', '4 sprigs thyme'], ['1', 'lb', 'carrots', '1 lb carrots, cut in chunks'], ['1', null, 'onion', '1 onion, quartered'],
    ['1', 'lb', 'small potatoes', '1 lb small potatoes'],
  ].map(function (r) { return { section: null, name: r[2], amount: r[0], unit: r[1], text: r[3], notes: [] }; }).concat(
    [['2', 'tbsp', 'flour', '2 tbsp flour'], ['1', 'cup', 'chicken stock', '1 cup chicken stock'], ['1', 'tbsp', 'butter', '1 tbsp butter'],
     ['1', 'tsp', 'lemon juice', '1 tsp lemon juice'], [null, null, 'salt', 'Salt to taste']]
      .map(function (r) { return { section: 'For the gravy', name: r[2], amount: r[0], unit: r[1], text: r[3], notes: [] }; })),
  steps: [
    'Heat the oven to 425 F. Pat the chicken dry and season it inside and out with the salt and pepper.',
    'Rub the soft butter under the skin of the breast and over the legs. Put the lemon halves, garlic and thyme in the cavity.',
    'Scatter the carrots, onion and potatoes in a roasting pan and set the chicken on top, breast up.',
    'Roast 60 to 75 minutes, until the thigh reads 165 F and the juices run clear.',
    'Move the chicken to a board and rest it 10 minutes under foil. Keep the vegetables warm.',
    'Meanwhile make the gravy: pour off all but 2 tbsp of fat, stir in the flour and cook 1 minute.',
    'Whisk in the stock, scraping up the browned bits, and simmer until it thickens, about 3 minutes.',
    'Finish the gravy with the butter and lemon juice, season, carve the chicken and serve.',
  ],
  has_photo: true,
};

const CATEGORIES = ['Breakfast', 'Dessert', 'Main dish', 'Side', 'Soup', 'Salad', 'Bread', 'Snack', 'Drinks'];
const SUBS = { 'Main dish': ['Beef', 'Chicken', 'Pasta', 'Pork', 'Fish', 'Vegetarian'], Dessert: ['Cake', 'Cookies', 'Pie'], Side: ['Vegetables', 'Potatoes'] };
const WORDS = ['Garden', 'Smoky', 'Golden', 'Rustic', 'Herb', 'Spicy', 'Lemon', 'Maple', 'Honey', 'Ginger', 'Savory', 'Crispy', 'Creamy', 'Sunday', 'Easy', 'Quick'];
const NOUNS = ['Stew', 'Bake', 'Skillet', 'Salad', 'Soup', 'Muffins', 'Tacos', 'Casserole', 'Roast', 'Bowl', 'Pie', 'Cookies', 'Pancakes', 'Chili', 'Curry', 'Bread'];

export const summaries = [{ id: 1, name: ROAST.name, category: ROAST.category, subcategory: ROAST.subcategory }];
for (let i = 2; i <= 450; i++) {
  const c = i % 11 === 0 ? null : CATEGORIES[i % CATEGORIES.length];
  const subs = c && SUBS[c];
  summaries.push({
    id: i,
    name: WORDS[i % WORDS.length] + ' ' + WORDS[(i * 7) % WORDS.length] + ' ' + NOUNS[(i * 3) % NOUNS.length] + ' ' + i,
    category: c,
    subcategory: subs && i % 3 ? subs[i % subs.length] : null,
  });
}

export function recipe(id, servings) {
  const base = id === 1 ? ROAST : null;
  const s = summaries.find(function (r) { return r.id === id; });
  if (!s) return null;
  const factor = servings ? Number(servings) / 4 : 1;
  const r = base
    ? JSON.parse(JSON.stringify(base))
    : {
        id: id, recipe_uuid: 'uuid-' + id, name: s.name, category: s.category, subcategory: s.subcategory, rating: id % 6,
        tags: id % 2 ? ['quick'] : [], cookbook: null, author: null, source_url: null, servings: '4', servings_unit: 'servings',
        can_scale: id % 5 !== 0, oven: id % 4 === 0 ? '350 F' : null, notes: [],
        ingredients: [
          { section: null, name: 'olive oil', amount: '2', unit: 'tbsp', text: '2 tbsp olive oil', notes: [] },
          { section: null, name: 'onion', amount: '1', unit: null, text: '1 onion, chopped', notes: [] },
          { section: null, name: 'tomatoes', amount: '1', unit: 'can', text: '1 can tomatoes', notes: ['or 4 fresh'] },
          { section: null, name: 'beans', amount: '2', unit: 'cups', text: '2 cups beans', notes: [] },
          { section: null, name: 'salt', amount: null, unit: null, text: 'Salt and pepper', notes: [] },
        ],
        steps: ['Warm the oil and soften the onion, 5 minutes.', 'Add the rest and simmer 20 minutes.', 'Season and serve.'],
        has_photo: id % 3 !== 0,
      };
  if (servings && r.can_scale) {
    r.servings = String(servings);
    r.ingredients.forEach(function (i) {
      if (i.amount && /^\d+$/.test(i.amount)) {
        const n = Math.round(Number(i.amount) * factor * 100) / 100;
        i.text = i.text.replace(i.amount, String(n));
        i.amount = String(n);
      }
    });
  }
  if (r.has_photo) {
    r.photo = photo(id, r.name.split(' ')[0]);
    r.thumb = r.photo;
  }
  return r;
}

function iso(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/** Meals planned in the harness (date -> slot -> recipe ids), on top of the fixed plan. */
export const added = {};

export function meals() {
  const today = new Date();
  const days = [];
  const plan = {
    '-2': [['Breakfast', [12]], ['Dinner', [30, 31]]],
    '-1': [],
    '0': [['Breakfast', [12]], ['Dinner', [1, 32]]],
    '1': [['Lunch', [40]]],
    '2': [],
    '3': [['Dinner', [55]]],
    '4': [['Breakfast', [60]], ['Lunch', [61]], ['Dinner', [62]]],
    '5': [['Dinner', [70]]],
    '6': [],
    '7': [['Dinner', [80, 81]]],
  };
  let mealId = 100;
  for (let off = -2; off <= 7; off++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + off);
    days.push({
      date: iso(d),
      weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
      is_today: off === 0,
      slots: withAdded(iso(d), plan[String(off)]).map(function (s) {
        const recipes = s[1].map(function (id) {
          const r = recipe(id, null);
          r.meal_id = mealId++;
          r.planned_servings = '4';
          return r;
        });
        return { slot: s[0], names: recipes.map(function (r) { return r.name; }).join(', '), recipes: recipes };
      }),
    });
  }
  return { from: days[0].date, to: days[days.length - 1].date, today: days[2].date, days: days };
}

function withAdded(date, fixed) {
  const more = added[date] || {};
  const slots = fixed.map(function (s) { return [s[0], s[1].concat(more[s[0]] || [])]; });
  Object.keys(more).forEach(function (slot) {
    if (!slots.some(function (s) { return s[0] === slot; })) slots.push([slot, more[slot].slice()]);
  });
  const order = ['Breakfast', 'Lunch', 'Dinner'];
  return slots.sort(function (a, b) { return order.indexOf(a[0]) - order.indexOf(b[0]); });
}

export const shoppingItems = [
  ['Onions', '2', null, 'Produce', false, false, 'Chili 31'],
  ['Green beans', '1', 'lb', 'Produce', false, false, 'Green Beans'],
  ['Carrots', '1', 'lb', 'Produce', false, true, 'Roast Chicken with Lemon and Garlic'],
  ['Lemons', '2', null, 'Produce', false, false, null],
  ['Milk', '1', 'gal', 'Dairy', false, true, null],
  ['Butter', '3', 'tbsp', 'Dairy', false, false, 'Roast Chicken with Lemon and Garlic'],
  ['Chicken stock', '1', 'cup', 'Canned goods', false, false, 'Roast Chicken with Lemon and Garlic'],
  ['Batteries', null, null, null, false, false, 'typed by hand'],
  ['Flour', '2', 'tbsp', 'Baking', true, false, 'Roast Chicken with Lemon and Garlic'],
  ['Salt', null, null, 'Spices', true, false, null],
].map(function (r, i) {
  return { id: 500 + i, name: r[0], amount: r[1], unit: r[2], aisle: r[3], in_pantry: r[4], checked: r[5], source: r[6] };
});

export const pantryItems = [
  ['Flour', 'Baking', true, '2026-12-01', false],
  ['Baking soda', 'Baking', false, null, false],
  ['Sugar', 'Baking', true, '2026-11-20', false],
  ['Cumin', 'Spices', true, null, true],
  ['Salt', 'Spices', true, null, false],
  ['Olive oil', 'Oils', true, '2026-10-05', false],
  ['Rice', null, false, null, false],
].map(function (r, i) {
  return { id: 900 + i, name: r[0], aisle: r[1], on_hand: r[2], added_on: r[3], exact_match: r[4] };
});
