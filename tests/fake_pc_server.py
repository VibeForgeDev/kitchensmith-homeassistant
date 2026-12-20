"""The tests' fake PC as a real http server, to try the integration in a real Home Assistant during development.

    docker run --rm -v "$PWD:/repo" -p 127.0.0.1:5090:5090 kitchensmith-ha-test python -m tests.fake_pc_server

Key: tests/conftest.py's KEY. Never on port 5000 (the real KitchenSmith's).
"""

from __future__ import annotations

import json

from aiohttp import web

from custom_components.kitchensmith.api import (
    BadRequest,
    CannotConnect,
    InvalidAuth,
    NotFound,
    NotMainPc,
    NotSetUp,
)

from .conftest import FakePc

PORT = 5090


def app() -> web.Application:
    pc = FakePc()

    async def handle(request: web.Request) -> web.Response:
        auth = request.headers.get("Authorization", "")
        pc.presented = auth[len("Bearer "):] if auth.startswith("Bearer ") else None
        path = request.path[len("/api/ha/v1"):]
        body = await request.json() if request.can_read_body else None
        try:
            result = await pc.request(request.method, path, body=body, params=dict(request.query))
        except InvalidAuth as err:
            return _refuse(401, "unauthorized", err)
        except NotSetUp as err:
            return _refuse(503, "not_set_up", err)
        except NotMainPc as err:
            return _refuse(503, "not_main_pc", err)
        except NotFound as err:
            return _refuse(404, "not_found", err)
        except BadRequest as err:
            return _refuse(400, "bad_request", err)
        except CannotConnect:
            return web.Response(status=500)
        if isinstance(result, bytes):
            return web.Response(body=_jpeg(), content_type="image/jpeg")
        return web.json_response(result)

    application = web.Application()
    application.router.add_route("*", "/api/ha/v1/{tail:.*}", handle)
    return application


def _refuse(status: int, code: str, err: Exception) -> web.Response:
    return web.Response(
        status=status, text=json.dumps({"ok": False, "code": code, "error": str(err)}), content_type="application/json"
    )


def _jpeg() -> bytes:
    """A small orange JPEG, so photos show something."""
    from io import BytesIO

    from PIL import Image

    out = BytesIO()
    Image.new("RGB", (320, 240), (214, 120, 60)).save(out, "JPEG")
    return out.getvalue()


if __name__ == "__main__":
    web.run_app(app(), host="0.0.0.0", port=PORT)
