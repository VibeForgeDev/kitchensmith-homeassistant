"""Photos reach browsers only through Home Assistant: a signed-in user, or a signed URL."""

from homeassistant.core import HomeAssistant


async def test_a_signed_in_user_gets_the_photo(hass: HomeAssistant, loaded, hass_client):
    client = await hass_client()
    resp = await client.get(f"/api/kitchensmith/photo/{loaded.entry_id}/2")
    assert resp.status == 200
    assert resp.headers["Content-Type"] == "image/jpeg"
    assert await resp.read() == b"\xff\xd8photo"
    resp = await client.get(f"/api/kitchensmith/photo/{loaded.entry_id}/2/thumb")
    assert await resp.read() == b"\xff\xd8thumb"


async def test_no_photo_or_a_bad_path_is_404(hass: HomeAssistant, loaded, hass_client):
    client = await hass_client()
    for path in (f"{loaded.entry_id}/3", f"{loaded.entry_id}/abc", f"{loaded.entry_id}/2/big", "no-entry/2"):
        resp = await client.get(f"/api/kitchensmith/photo/{path}")
        assert resp.status == 404, path
    resp = await client.get(f"/api/kitchensmith/photo/{loaded.entry_id}/3/thumb")
    assert resp.headers["Cache-Control"] == "private, max-age=600"


async def test_a_signed_url_works_without_signing_in(hass: HomeAssistant, loaded, hass_ws_client, hass_client_no_auth):
    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id({"type": "kitchensmith/recipe", "recipe_id": 2})
    signed = (await ws.receive_json())["result"]["thumb"]
    client = await hass_client_no_auth()
    assert (await client.get(signed)).status == 200
    assert (await client.get(f"/api/kitchensmith/photo/{loaded.entry_id}/2")).status == 401
