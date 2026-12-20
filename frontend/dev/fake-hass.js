// A fake `hass` answering the commands of docs/WEBSOCKET.md from fixtures.js, for the dev harness only.
// ?offline makes the PC "not answer": reads and writes fail with `unavailable` and the subscription says so.
import { summaries, recipe, meals, added, shoppingItems, pantryItems } from './fixtures.js';

export function fakeHass(options) {
  const offline = !!(options && options.offline);
  let shopping = shoppingItems.map(function (i) { return Object.assign({}, i); });
  let pantry = pantryItems.map(function (i) { return Object.assign({}, i); });
  let nextId = 2000;
  let version = 1;
  const subscribers = [];
  const log = [];

  function shoppingState() { return { version: 'v' + version, items: shopping.map(function (i) { return Object.assign({}, i); }) }; }
  function pantryState() { return { version: 'p' + version, items: pantry.map(function (i) { return Object.assign({}, i); }) }; }
  function changed() {
    version++;
    setTimeout(function () {
      subscribers.forEach(function (cb) { cb({ connected: true, shopping: shoppingState(), pantry: pantryState() }); });
    }, 50);
  }
  function fail(code, message) { return Promise.reject({ code: code, message: message }); }
  function find(list, id) { return list.find(function (i) { return i.id === id; }); }
  function categories() {
    const set = new Set(summaries.map(function (r) { return r.category || 'Uncategorized'; }));
    return Array.from(set).sort(function (a, b) {
      if (a === 'Uncategorized') return 1;
      if (b === 'Uncategorized') return -1;
      return a.localeCompare(b);
    });
  }

  function handle(msg) {
    log.push(msg);
    if ('id' in msg) return fail('invalid_format', 'id is the message id');
    if (offline) return fail('unavailable', "KitchenSmith PC isn't answering.");
    switch (msg.type) {
      case 'kitchensmith/info':
        return Promise.resolve({ name: 'KITCHEN-PC', app: '2.0.6', connected: true, entry_id: 'fake' });
      case 'kitchensmith/meals':
        return Promise.resolve(meals());
      case 'kitchensmith/recipes':
        return Promise.resolve({ count: summaries.length, categories: categories(), recipes: summaries });
      case 'kitchensmith/recipe': {
        const r = recipe(msg.recipe_id, msg.servings);
        return r ? Promise.resolve(r) : fail('not_found', 'There is no such recipe in KitchenSmith.');
      }
      case 'kitchensmith/meals/add': {
        if (!recipe(msg.recipe_id, null)) return fail('not_found', 'There is no such recipe in KitchenSmith.');
        const day = (added[msg.date] = added[msg.date] || {});
        const ids = (day[msg.slot] = day[msg.slot] || []);
        const fixed = meals().days.find(function (d) { return d.date === msg.date; });
        const slot = fixed && fixed.slots.find(function (s) { return s.slot === msg.slot; });
        const already = ids.indexOf(msg.recipe_id) >= 0 || (slot && slot.recipes.some(function (r) { return r.id === msg.recipe_id; }));
        if (already) return Promise.resolve({ status: 'already_planned', date: msg.date, slot: msg.slot });
        ids.push(msg.recipe_id);
        setTimeout(function () { subscribers.forEach(function (cb) { cb({ connected: true, meals: meals() }); }); }, 50);
        return Promise.resolve({ status: 'added', date: msg.date, slot: msg.slot });
      }
      case 'kitchensmith/shopping':
        return Promise.resolve(shoppingState());
      case 'kitchensmith/pantry':
        return Promise.resolve(pantryState());
      case 'kitchensmith/shopping/add': {
        if (!msg.name || !String(msg.name).trim()) return fail('bad_request', "The name can't be blank.");
        const same = shopping.find(function (i) { return i.name.toLowerCase() === String(msg.name).toLowerCase(); });
        if (same) return Promise.resolve({ status: 'duplicate', item: same });
        const item = { id: nextId++, name: msg.name, amount: msg.amount || null, unit: msg.unit || null, aisle: null, in_pantry: false, checked: false, source: msg.source || null };
        shopping.push(item);
        changed();
        return Promise.resolve({ status: 'added', item: item });
      }
      case 'kitchensmith/shopping/update': {
        const item = find(shopping, msg.item_id);
        if (!item) return fail('not_found', 'There is no such item. It may have been removed on another device.');
        if ('name' in msg && !String(msg.name || '').trim()) return fail('bad_request', "The name can't be blank.");
        ['checked', 'name', 'amount', 'unit', 'aisle', 'source'].forEach(function (k) { if (k in msg) item[k] = msg[k]; });
        changed();
        return Promise.resolve({ item: item });
      }
      case 'kitchensmith/shopping/need_to_buy': {
        const item = find(shopping, msg.item_id);
        if (!item) return fail('not_found', 'There is no such item.');
        item.in_pantry = false;
        const p = pantry.find(function (x) { return x.name.toLowerCase() === item.name.toLowerCase(); });
        if (p) p.on_hand = false;
        changed();
        return Promise.resolve({ pantry_marked_out: p ? 1 : 0, item: item });
      }
      case 'kitchensmith/shopping/remove':
        if (!find(shopping, msg.item_id)) return fail('not_found', 'There is no such item.');
        shopping = shopping.filter(function (i) { return i.id !== msg.item_id; });
        changed();
        return Promise.resolve({});
      case 'kitchensmith/shopping/add_week':
        shopping.push({ id: nextId++, name: 'Tomatoes', amount: '1', unit: 'can', aisle: 'Canned goods', in_pantry: false, checked: false, source: 'Spicy Stew 55' });
        changed();
        return Promise.resolve({ week_of: meals().from, meals: 4 });
      case 'kitchensmith/shopping/add_recipe': {
        const r = recipe(msg.recipe_id, msg.servings);
        if (!r) return fail('not_found', 'There is no such recipe in KitchenSmith.');
        r.ingredients.forEach(function (i) {
          shopping.push({ id: nextId++, name: i.name, amount: i.amount, unit: i.unit, aisle: null, in_pantry: false, checked: false, source: r.name });
        });
        changed();
        return Promise.resolve({});
      }
      case 'kitchensmith/shopping/clear':
        shopping = [];
        changed();
        return Promise.resolve({});
      case 'kitchensmith/pantry/add': {
        if (!msg.name || !String(msg.name).trim()) return fail('bad_request', "The name can't be blank.");
        const same = pantry.find(function (i) { return i.name.toLowerCase() === String(msg.name).toLowerCase(); });
        if (same) return Promise.resolve({ status: 'already_there', item: same });
        const item = { id: nextId++, name: msg.name, aisle: msg.aisle || null, on_hand: true, added_on: new Date().toISOString().slice(0, 10), exact_match: false };
        pantry.push(item);
        changed();
        return Promise.resolve({ status: 'added', item: item });
      }
      case 'kitchensmith/pantry/update': {
        const item = find(pantry, msg.item_id);
        if (!item) return fail('not_found', 'There is no such item.');
        if ('added_on' in msg && msg.added_on !== null && !/^\d{4}-\d{2}-\d{2}$/.test(msg.added_on)) {
          return fail('bad_request', 'added_on must be a date (YYYY-MM-DD), or null to clear it.');
        }
        ['on_hand', 'aisle', 'added_on', 'exact_match'].forEach(function (k) { if (k in msg) item[k] = msg[k]; });
        changed();
        return Promise.resolve({ item: item });
      }
      case 'kitchensmith/pantry/remove':
        if (!find(pantry, msg.item_id)) return fail('not_found', 'There is no such item.');
        pantry = pantry.filter(function (i) { return i.id !== msg.item_id; });
        changed();
        return Promise.resolve({});
      default:
        return fail('unknown_command', 'Unknown command ' + msg.type);
    }
  }

  return {
    log: log,
    themes: { darkMode: !!(options && options.dark) },
    callWS: function (msg) {
      return new Promise(function (r) { setTimeout(r, 30); }).then(function () { return handle(msg); });
    },
    connection: {
      subscribeMessage: function (cb, msg) {
        log.push(msg);
        subscribers.push(cb);
        setTimeout(function () {
          cb(offline ? { connected: false } : { connected: true, shopping: shoppingState(), pantry: pantryState(), meals: meals() });
        }, 30);
        return Promise.resolve(function () {
          const i = subscribers.indexOf(cb);
          if (i >= 0) subscribers.splice(i, 1);
        });
      },
    },
  };
}
