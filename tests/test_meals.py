"""The pure helpers the entities share."""

from datetime import date, timedelta, timezone

from custom_components.kitchensmith.meals import (
    clip,
    dinner_photo,
    events,
    parse_summary,
    slot_names,
    summary,
    to_buy,
    day,
)

from .conftest import TODAY, FakePc


def test_events_are_one_per_planned_slot_at_the_apps_times():
    meals = FakePc().meals(TODAY - timedelta(days=2), 10)
    found = events(meals, timezone.utc)
    assert [e.summary for e in found] == [
        "Dinner: Tomato Soup",
        "Breakfast: Pancakes",
        "Dinner: Roast Chicken, Green Beans",
        "Lunch: Tomato Soup",
    ]
    dinner = found[2]
    assert (dinner.start.hour, (dinner.end - dinner.start)) == (18, timedelta(hours=1))
    assert dinner.uid == "2026-12-19|Dinner"
    assert dinner.description == "Roast Chicken\nGreen Beans"
    assert found[1].start.hour == 7 and found[3].start.hour == 12


def test_an_unknown_slot_is_at_noon_and_listed_after_dinner():
    meals = {"days": [{"date": "2026-12-19", "slots": [
        {"slot": "Snack", "recipes": [{"name": "Apple"}]},
        {"slot": "Dinner", "recipes": [{"name": "Soup"}]},
    ]}]}
    found = events(meals, timezone.utc)
    assert [e.summary for e in found] == ["Dinner: Soup", "Snack: Apple"]
    assert found[1].start.hour == 12


def test_slot_names_and_dinner_photo():
    meals = FakePc().meals(TODAY - timedelta(days=2), 10)
    assert slot_names(day(meals, TODAY)) == {"Breakfast": "Pancakes", "Dinner": "Roast Chicken, Green Beans"}
    assert slot_names(day(meals, date(2030, 1, 1))) == {}
    assert dinner_photo(meals, TODAY) == 2
    assert dinner_photo(meals, TODAY + timedelta(days=1)) is None


def test_to_buy_counts_unchecked_rows_not_already_in_the_kitchen():
    assert to_buy(FakePc().shopping_json()) == 1
    assert to_buy(None) == 0


def test_summary_round_trips():
    assert summary({"name": "Milk", "amount": "1", "unit": "gal"}) == "Milk (1 gal)"
    assert summary({"name": "Onions", "amount": "2", "unit": None}) == "Onions (2)"
    assert summary({"name": "Salt", "amount": None, "unit": None}) == "Salt"
    assert parse_summary("Milk (1 gal)") == ("Milk", "1", "gal", True)
    assert parse_summary("Onions (2)") == ("Onions", "2", None, True)
    assert parse_summary("  eggs ") == ("eggs", None, None, False)
    assert parse_summary("Flour (all purpose) (2 cups)") == ("Flour (all purpose)", "2", "cups", True)
    assert parse_summary("(2)") == ("(2)", None, None, False)


def test_clip():
    assert clip("x" * 10) == "x" * 10
    assert len(clip("x" * 300)) == 255
