# KitchenSmith for Home Assistant

> [!TIP]
> **Support KitchenSmith.** KitchenSmith is free. If it helps you, please consider a donation to support its development: [**Donate $20 on GitHub Sponsors**](https://github.com/sponsors/VibeForgeDev/sponsorships?sponsor=VibeForgeDev&frequency=one-time&amount=20) (one time; you can change the amount, or choose monthly).

Your household's KitchenSmith meals, recipes, shopping list and pantry in Home Assistant: a **KitchenSmith** panel in
the sidebar (made for a kitchen tablet in landscape), cards for your own dashboards, a ready-made dashboard, and
entities for automations and Assist.

It talks to the household's **main KitchenSmith PC** on your home network. Only Home Assistant talks to the PC: tablets
and phones use Home Assistant as they always do, so it also works through Nabu Casa or your own remote access.

## What you need

- KitchenSmith **2.0.6 or later** on the household's main PC, running.
- Home Assistant **2025.2 or later**, with [HACS](https://hacs.xyz).
- The PC and Home Assistant on the same home network.

## Install

1. In Home Assistant, open **HACS**, the three-dot menu, **Custom repositories**. Add
   `https://github.com/VibeForgeDev/kitchensmith-homeassistant` with the type **Integration**.
2. Find **KitchenSmith** in HACS, **Download**, then restart Home Assistant.
3. On the KitchenSmith PC: **Settings > Chrome extension, Alexa and Home Assistant > Connect Home Assistant**, then
   **Copy key**.
4. In Home Assistant: **Settings > Devices & services**. KitchenSmith is usually **Discovered** already ("KitchenSmith
   found: YOUR-PC"): choose **Add**, paste the key, done. If it isn't, choose **Add integration > KitchenSmith** and give
   the PC's name (for example `kitchen-pc.local`) or address, port `5000`, and the key.

Windows may ask once whether KitchenSmith may use the network: allow it on private networks.

Updates come through HACS like any other download.

## The KitchenSmith panel

**KitchenSmith** appears in the sidebar for every user (an admin can hide it per user). It has four tabs:

- **Meals**: the 2 days before today, today and the 7 days after, one row a day under Breakfast, Lunch and Dinner
  columns, each recipe with its photo (on a phone, one day under another). Tap a recipe to open it full screen, scaled
  to that meal.
- **Recipes**: the whole library by category, with photos and search. Tap one to open it full screen.
- **Shopping**: the list as the app groups it (by aisle, "Already in my kitchen" last). Add, check off, edit (name,
  amount, unit, aisle, From), need to buy, remove, add this week's meals, and clear the list.
- **Pantry**: add, mark out or put back, edit (aisle, added date, exact match), and remove.

A full-screen recipe shows the ingredients and the steps side by side, each scrolling by itself, with a servings
stepper (on screen only) and **Add ingredients to shopping list**.

Changes go straight to the PC and reach phones and other PCs at their next sync. If the PC is off, the panel keeps
showing what it has with "KitchenSmith PC isn't answering", and changes wait until it's back.

## A kitchen iPad as a kiosk

Made for an iPad (an iPad Air 2 on iPadOS 15 works) in landscape, showing Home Assistant in Safari:

1. In Safari, open Home Assistant and sign in, ideally as a separate, non-admin Home Assistant user for the kitchen.
2. Open the KitchenSmith panel, then change the address to end in `/kitchensmith?kiosk` and open it. Kiosk mode hides
   Home Assistant's sidebar, so only Meals, Recipes, Shopping and Pantry show.
3. **Share > Add to Home Screen**. Open KitchenSmith from the Home Screen from now on: it runs full screen.
4. iPad **Settings > Display & Brightness > Auto-Lock > Never**.
5. iPad **Settings > Accessibility > Guided Access**: on, set a passcode, and **Display Auto-Lock > Never**.
6. Open KitchenSmith from the Home Screen, triple-click the Home button, turn off the Sleep/Wake and Volume buttons under
   **Options**, and tap **Start**. Triple-click and the passcode end it.
7. Keep the iPad plugged in.

Before updating Home Assistant, check its release notes still support Safari 15 if your tablet is that old.

## Cards and the dashboard

Every card is in the card picker under **KitchenSmith**, with a visual editor:

| Card | Shows | Options |
|---|---|---|
| `custom:kitchensmith-meals-card` | The meals list | `days_back` (0-2), `days_ahead` (0-7), `slots`, `photos` (`all`, `today`, `none`) |
| `custom:kitchensmith-today-card` | Today's meals, large, with photos | `slots` |
| `custom:kitchensmith-today-compact-card` | Today's Breakfast, Lunch and Dinner side by side in one small card, each recipe with a small photo: tap a recipe to open it, or a meal's **+** to search the recipes and plan one (any day, any meal; KitchenSmith 2.0.9 or later on the PC) | `slots` |
| `custom:kitchensmith-recipes-card` | The recipe browser | `category` |
| `custom:kitchensmith-shopping-card` | The shopping list and its actions | `show_checked`, `compact` |
| `custom:kitchensmith-pantry-card` | The pantry and its actions | `show` (`on_hand`, `out`, `all`) |

**A whole dashboard:** Settings > Dashboards > **Add dashboard > New dashboard from scratch**, open it, choose the pencil,
the three-dot menu, **Raw configuration editor**, replace everything with

```yaml
strategy:
  type: custom:kitchensmith
```

and **Save**. It builds Today, Meals, Recipes, Shopping and Pantry views. To rearrange it, use **Take control**.

## Entities and actions

| Entity | What it is |
|---|---|
| `calendar.kitchensmith_meals` | One event per planned slot ("Dinner: Roast Chicken, Green Beans") at 7:00, 12:00 and 18:00, one hour long |
| `todo.kitchensmith_shopping` | The shopping list as a Home Assistant to-do list, also for **Assist** ("add milk to the KitchenSmith shopping list"). An item reads "Milk (1 gal)"; its description is the row's From |
| `sensor.kitchensmith_today`, `sensor.kitchensmith_tomorrow` | That day's dinner; every slot in the attributes |
| `sensor.kitchensmith_shopping_to_buy` | How many unchecked items need buying |
| `image.kitchensmith_dinner` | Tonight's dinner photo |
| `binary_sensor.kitchensmith_connected` | Whether the PC answers |

Actions: `kitchensmith.add_to_shopping` (`name`, `amount`, `unit`, `note`), `kitchensmith.add_to_pantry` (`name`,
`aisle`) and `kitchensmith.mark_pantry_out` (`name`).

## When something's wrong

| What you see | What to do |
|---|---|
| "KitchenSmith needs its key again" | The key was changed (Make a new key) or removed on the PC: copy it again from KitchenSmith's Settings and paste it. |
| A repair: "KitchenSmith's main PC has changed" | Another PC became the main one. Home Assistant follows it by itself when it sees it; if it doesn't, use **Reconfigure** on the integration with the main PC's name. |
| "KitchenSmith PC isn't answering" | The PC is off, KitchenSmith isn't running, or Windows' firewall blocks it. |

Home Assistant and the PC talk plain http on your home network, as KitchenSmith's Alexa bridge does. The key is kept in
Home Assistant's config entry and never logged.

## Development

| Tool | For |
|---|---|
| Docker | The integration's tests (Home Assistant's test harness runs on Linux) |
| Node.js 20 or later | The panel's and cards' build and tests |

```bash
docker build -f Dockerfile.test -t kitchensmith-ha-test .
docker run --rm -v "$PWD:/repo" kitchensmith-ha-test           # pytest
cd frontend && npm ci && npm test && npm run build              # builds custom_components/kitchensmith/frontend/kitchensmith.js
```

The built bundle is checked in, because HACS installs `custom_components/kitchensmith` as it is. The panel's and cards'
websocket commands are in `docs/WEBSOCKET.md`. The PC's side is KitchenSmith's `/api/ha/v1`.

## License

All rights reserved; see [LICENSE](LICENSE).
