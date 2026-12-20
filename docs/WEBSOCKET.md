# The panel's and cards' websocket commands

The KitchenSmith panel and cards talk only to Home Assistant, never to the PC. They use Home Assistant's websocket
(`hass.callWS(...)` and `hass.connection.subscribeMessage(...)`). Every command takes an optional `entry_id`; without
one, the first loaded KitchenSmith entry is used.

A refused command is a websocket error: `{code, message}`, where `code` is one of

| code | meaning | what the screen does |
|---|---|---|
| `not_loaded` | No KitchenSmith entry is set up and loaded in Home Assistant | "KitchenSmith isn't set up in Home Assistant." |
| `unavailable` | The PC didn't answer, or isn't the main PC any more | the "KitchenSmith PC isn't answering" bar; keeps what it shows |
| `not_found` | The recipe, row or item is gone (removed on another device) | the message, then refresh |
| `bad_request` | The PC refused a value (blank name, bad date) | the message, next to the field |

`message` is always a sentence for people.

## Reads

`kitchensmith/info` -> `{name, app, connected, entry_id}`: the PC's name, its app version, and whether it answered last.

`kitchensmith/meals` `{start?: "YYYY-MM-DD", days?: 1..31}` -> the PC's meals, default the 2 days before today to the 7
after:

```json
{
  "from": "2026-12-17", "to": "2026-12-26", "today": "2026-12-19",
  "days": [
    {"date": "2026-12-19", "weekday": "Saturday", "is_today": true,
     "slots": [
       {"slot": "Dinner", "names": "Roast Chicken, Green Beans",
        "recipes": [RECIPE + {"meal_id": 12, "planned_servings": "4"}]}
     ]}
  ]
}
```

Only slots with something planned are listed, in the order Breakfast, Lunch, Dinner (then any other). A day with
nothing planned has `"slots": []`.

`kitchensmith/recipes` -> `{count, categories: ["Breakfast", ..., "Uncategorized"], recipes: [{id, name, category,
subcategory, thumb}]}` (category and subcategory may be null; null category counts as "Uncategorized"). `thumb` is a
signed thumbnail URL for each recipe with a photo (`has_photo`, KitchenSmith 2.0.8 or later); before 2.0.8 the PC
doesn't say, so every recipe gets one and one without a photo answers 404.

`kitchensmith/recipe` `{recipe_id, servings?: "6"}` -> RECIPE.

RECIPE is

```json
{
  "id": 7, "recipe_uuid": "...", "name": "Roast Chicken",
  "category": "Main dish", "subcategory": "Chicken", "rating": 5,
  "tags": ["family"], "cookbook": null, "author": null, "source_url": null,
  "servings": "4", "servings_unit": "servings", "can_scale": true,
  "oven": "425 F", "notes": ["..."],
  "ingredients": [{"section": null, "name": "chicken", "amount": "1", "unit": null,
                   "text": "1 whole chicken (4 lb)", "notes": []}],
  "steps": ["Heat the oven to 425 F. ...", "..."],
  "has_photo": true,
  "photo": "/api/kitchensmith/photo/<entry>/7?authSig=...",
  "thumb": "/api/kitchensmith/photo/<entry>/7/thumb?authSig=..."
}
```

`photo` and `thumb` are present only when `has_photo` is true. They are signed Home Assistant URLs good for 24 hours,
usable directly as `<img src>`. `servings` is the servings the recipe is shown at (the planned meal's or the one asked
for), and `can_scale` says whether the stepper can change it. Section headings ("For the gravy") are each
ingredient's `section`; consecutive ingredients with the same section belong under one heading.

`kitchensmith/shopping` -> `{version, items: [SHOPPING_ITEM]}`, in the app's order. It, `kitchensmith/pantry` and
`kitchensmith/meals` with no fields answer `unavailable` when the PC didn't answer the last poll.
SHOPPING_ITEM is `{id, name, amount, unit, aisle, in_pantry, checked, source}` (amount, unit, aisle and source may be
null). `in_pantry` rows are the "Already in my kitchen" group, shown last. The others are grouped by `aisle` (null is
"Other"), in the order the aisles first appear.

`kitchensmith/pantry` -> `{version, items: [PANTRY_ITEM]}`.
PANTRY_ITEM is `{id, name, aisle, on_hand, added_on, exact_match}` (`added_on` is "YYYY-MM-DD" or null).

## Writes (each answers once the PC has done it; the lists then refresh for every subscriber)

A row's or item's id is sent as `item_id` (`id` is the websocket message's own).

| Command | Fields | Result |
|---|---|---|
| `kitchensmith/shopping/add` | `name`, `amount?`, `unit?`, `source?` | `{status: "added" \| "merged" \| "duplicate", item}` |
| `kitchensmith/shopping/update` | `item_id`, any of `checked`, `name`, `amount`, `unit`, `aisle`, `source` (null clears the last four) | `{item}` |
| `kitchensmith/shopping/need_to_buy` | `item_id` | `{pantry_marked_out, item}` |
| `kitchensmith/shopping/remove` | `item_id` | `{}` |
| `kitchensmith/shopping/add_week` | | `{week_of, meals}` (meals = how many planned meals were added) |
| `kitchensmith/shopping/add_recipe` | `recipe_id`, `servings?` | `{}` |
| `kitchensmith/shopping/clear` | | `{}` |
| `kitchensmith/meals/add` | `date` ("YYYY-MM-DD"), `slot` (Breakfast, Lunch or Dinner), `recipe_id`, `servings?` | `{status: "added" \| "already_planned", date, slot}`; the recipe joins whatever the slot holds, and the meals refresh instead of the lists. KitchenSmith 2.0.9 or later: an older PC answers `bad_request` with "KitchenSmith on the PC is too old for this. ..." |
| `kitchensmith/pantry/add` | `name`, `aisle?` | `{status: "added" \| "already_there", item}` |
| `kitchensmith/pantry/update` | `item_id`, any of `on_hand`, `aisle`, `added_on` ("YYYY-MM-DD" or null), `exact_match` | `{item}` |
| `kitchensmith/pantry/remove` | `item_id` | `{}` |

## Live updates

`kitchensmith/subscribe` `{entry_id?}` is a subscription (`hass.connection.subscribeMessage(cb, {type:
"kitchensmith/subscribe"})`). Its first event carries everything, and each later event carries only what changed:

```json
{"connected": true, "shopping": {...}, "pantry": {...}, "meals": {...}}
```

- `connected` is in every event.
- `shopping` and `pantry` are the full lists (as their read commands give), sent whenever their `version` changes.
- `meals` is the default window (as `kitchensmith/meals` with no fields gives), sent when it changes, including at
  midnight.

Home Assistant polls the PC every 30 seconds for the lists and every 5 minutes for meals, and at once after a change
made from Home Assistant. The screens also refresh when the page becomes visible again (`visibilitychange`), by
calling the read commands.
