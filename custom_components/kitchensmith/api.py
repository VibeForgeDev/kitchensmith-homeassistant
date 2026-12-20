"""The KitchenSmith PC's Home Assistant API (/api/ha/v1), over plain http on the home network."""

from __future__ import annotations

import asyncio
from ipaddress import ip_address
from typing import Any

import aiohttp

from .const import REQUEST_TIMEOUT

API_PATH = "/api/ha/v1"


class KitchenSmithError(Exception):
    """Something went wrong talking to the PC. The message is a sentence for people."""


class CannotConnect(KitchenSmithError):
    """The PC didn't answer, or answered something that isn't KitchenSmith."""


class InvalidAuth(KitchenSmithError):
    """The PC refused the key (401)."""


class NotSetUp(InvalidAuth):
    """The PC has no Home Assistant key yet (503 not_set_up)."""


class NotMainPc(KitchenSmithError):
    """The PC isn't the household's main PC any more (503 not_main_pc)."""


class NotFound(KitchenSmithError):
    """The recipe, row or item is gone (404)."""


class BadRequest(KitchenSmithError):
    """The PC refused a value (400, 413, 415)."""


OLDER_PC = "KitchenSmith on the PC is too old for this. Update it from KitchenSmith's Settings, then try again."


class OlderPc(BadRequest):
    """The PC answered a plain 404 or 405: its KitchenSmith predates the request."""


def base_url(host: str, port: int) -> str:
    """The API's address; an IPv6 address goes in brackets."""
    try:
        if ip_address(host).version == 6:
            host = f"[{host}]"
    except ValueError:
        pass
    return f"http://{host}:{port}{API_PATH}"


class KitchenSmithApi:
    """One PC, one key. Never logs the key."""

    def __init__(self, session: aiohttp.ClientSession, host: str, port: int, key: str) -> None:
        self._session = session
        self.host = host
        self.port = port
        self._key = key
        self._base = base_url(host, port)

    def __repr__(self) -> str:
        return f"KitchenSmithApi(host={self.host!r}, port={self.port})"

    async def _request(
        self,
        method: str,
        path: str,
        *,
        body: dict[str, Any] | None = None,
        params: dict[str, str] | None = None,
        raw: bool = False,
        newer: bool = False,
    ) -> Any:
        """[newer]: the request came in a later KitchenSmith, so a plain 404 or 405 means the PC is too old for it."""
        headers = {"Authorization": f"Bearer {self._key}", "Accept": "application/json"}
        try:
            async with self._session.request(
                method,
                f"{self._base}{path}",
                headers=headers,
                json=body if body is not None else ({} if method in ("POST", "PATCH") else None),
                params=params,
                timeout=aiohttp.ClientTimeout(total=REQUEST_TIMEOUT),
                allow_redirects=False,
            ) as resp:
                if resp.status == 200:
                    if raw:
                        return await resp.read()
                    try:
                        return await resp.json(content_type=None)
                    except ValueError as err:
                        raise CannotConnect("The PC answered something that isn't KitchenSmith.") from err
                try:
                    problem = await resp.json(content_type=None)
                except ValueError:
                    problem = None
                raise _refusal(resp.status, problem, newer)
        except KitchenSmithError:
            raise
        except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as err:
            raise CannotConnect("The KitchenSmith PC isn't answering.") from err

    # Reads.
    async def info(self) -> dict[str, Any]:
        return await self._request("GET", "/info")

    async def meals(self, start: str | None = None, days: int | None = None) -> dict[str, Any]:
        params = {}
        if start is not None:
            params["start"] = start
        if days is not None:
            params["days"] = str(days)
        return await self._request("GET", "/meals", params=params or None)

    async def recipes(self) -> dict[str, Any]:
        return await self._request("GET", "/recipes")

    async def recipe(self, recipe_id: int, servings: str | None = None) -> dict[str, Any]:
        params = {"servings": servings} if servings else None
        return await self._request("GET", f"/recipes/{int(recipe_id)}", params=params)

    async def photo(self, recipe_id: int, thumb: bool = False) -> bytes:
        return await self._request("GET", f"/photos/{int(recipe_id)}{'/thumb' if thumb else ''}", raw=True)

    async def shopping(self) -> dict[str, Any]:
        return await self._request("GET", "/shopping")

    async def pantry(self) -> dict[str, Any]:
        return await self._request("GET", "/pantry")

    # The shopping list.
    # The meal plan (KitchenSmith 2.0.9): adds only, beside what the slot holds.
    async def plan_meal(self, date: str, slot: str, recipe_id: int, servings: str | None = None) -> dict[str, Any]:
        body: dict[str, Any] = {"date": date, "slot": slot, "recipe_id": int(recipe_id)}
        if servings:
            body["servings"] = servings
        return await self._request("POST", "/meals", body=body, newer=True)

    async def shopping_add(self, fields: dict[str, Any]) -> dict[str, Any]:
        return await self._request("POST", "/shopping", body=fields)

    async def shopping_update(self, item_id: int, fields: dict[str, Any]) -> dict[str, Any]:
        return await self._request("PATCH", f"/shopping/{int(item_id)}", body=fields)

    async def shopping_need_to_buy(self, item_id: int) -> dict[str, Any]:
        return await self._request("POST", f"/shopping/{int(item_id)}/need-to-buy")

    async def shopping_remove(self, item_id: int) -> dict[str, Any]:
        return await self._request("DELETE", f"/shopping/{int(item_id)}")

    async def shopping_add_week(self) -> dict[str, Any]:
        return await self._request("POST", "/shopping/add-week")

    async def shopping_add_recipe(self, recipe_id: int, servings: str | None = None) -> dict[str, Any]:
        body: dict[str, Any] = {"recipe_id": int(recipe_id)}
        if servings:
            body["servings"] = servings
        return await self._request("POST", "/shopping/add-recipe", body=body)

    async def shopping_clear(self) -> dict[str, Any]:
        return await self._request("POST", "/shopping/clear")

    # The pantry.
    async def pantry_add(self, fields: dict[str, Any]) -> dict[str, Any]:
        return await self._request("POST", "/pantry", body=fields)

    async def pantry_update(self, item_id: int, fields: dict[str, Any]) -> dict[str, Any]:
        return await self._request("PATCH", f"/pantry/{int(item_id)}", body=fields)

    async def pantry_remove(self, item_id: int) -> dict[str, Any]:
        return await self._request("DELETE", f"/pantry/{int(item_id)}")


def _refusal(status: int, problem: Any, newer: bool = False) -> KitchenSmithError:
    """The PC's refusal ({"ok": false, "code", "error"}) as an exception carrying its sentence."""
    code = problem.get("code") if isinstance(problem, dict) else None
    message = problem.get("error") if isinstance(problem, dict) else None
    if not isinstance(message, str) or not message:
        message = None
    if status == 401:
        return InvalidAuth(message or "The KitchenSmith PC refused the key.")
    if status == 503 and code == "not_set_up":
        return NotSetUp(message or "Home Assistant isn't connected in KitchenSmith's Settings yet.")
    if status == 503 and code == "not_main_pc":
        return NotMainPc(message or "That PC isn't the household's main KitchenSmith PC.")
    if status == 404 and code in ("not_found", None) and message:
        return NotFound(message)
    if status in (400, 413, 415) and message:
        return BadRequest(message)
    if newer and status in (404, 405) and message is None:
        # Not a KitchenSmith refusal to a request a later KitchenSmith added: this PC's version has no such route.
        return OlderPc(OLDER_PC)
    return CannotConnect(f"The KitchenSmith PC answered with an error ({status}).")
