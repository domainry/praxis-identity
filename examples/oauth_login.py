"""Local-only Praxis login example. Run with Python 3.10+ and the three variables below."""
import base64
import hashlib
import json
import os
import secrets
import time
from getpass import getpass
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ORIGIN = os.getenv("PRAXIS_ORIGIN", "http://127.0.0.1:31800").rstrip("/")
CLIENT = os.environ["PRAXIS_CLIENT_ID"]
SECRET = os.getenv("PRAXIS_CLIENT_SECRET") or getpass("Client Secret: ")
SCOPE = os.getenv("PRAXIS_SCOPE", "profile email")
CALLBACK = "http://127.0.0.1:18765/callback"
pending = {}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request_json(path, authorization, form=None):
    body = urlencode(form).encode() if form else None
    request = Request(ORIGIN + path, data=body, headers={"Authorization": authorization})
    with build_opener(NoRedirect).open(request, timeout=10) as response:
        return json.load(response)


class Login(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Never log callback URLs, authorization codes or tokens.

    def reply(self, status, text, location=None, cookie=None):
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        if location:
            self.send_header("Location", location)
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(text.encode())

    def do_GET(self):
        url = urlsplit(self.path)
        if self.headers.get("Host") != "127.0.0.1:18765":
            return self.reply(400, "Invalid host")
        if url.path == "/":
            for key, (_, _, expiry) in list(pending.items()):
                if expiry < time.monotonic():
                    pending.pop(key)
            sid, state, verifier = (secrets.token_urlsafe(32) for _ in range(3))
            pending[sid] = (state, verifier, time.monotonic() + 300)
            digest = hashlib.sha256(verifier.encode()).digest()
            params = urlencode(dict(
                response_type="code", client_id=CLIENT, redirect_uri=CALLBACK,
                scope=SCOPE, state=state, code_challenge_method="S256",
                code_challenge=base64.urlsafe_b64encode(digest).decode().rstrip("="),
            ))
            return self.reply(303, "", ORIGIN + "/oauth2/authorize?" + params,
                              f"demo_session={sid}; HttpOnly; SameSite=Lax; Path=/callback; Max-Age=300")
        if url.path != "/callback":
            return self.reply(404, "Not found")
        cookie = SimpleCookie(self.headers.get("Cookie", "")).get("demo_session")
        saved = pending.pop(cookie.value, None) if cookie else None
        q = parse_qs(url.query)
        if not saved or saved[2] < time.monotonic() or q.get("state") != [saved[0]]:
            return self.reply(400, "Invalid or expired state")
        if "error" in q or len(q.get("code", [])) != 1:
            return self.reply(403, "Login declined")
        basic = base64.b64encode(f"{CLIENT}:{SECRET}".encode()).decode()
        try:
            token = request_json("/oauth2/token", "Basic " + basic, dict(
                grant_type="authorization_code", code=q["code"][0],
                redirect_uri=CALLBACK, code_verifier=saved[1],
            ))
            user = request_json("/oauth2/userinfo", "Bearer " + token["access_token"])
            if not user.get("sub"):
                return self.reply(400, "Missing subject")
        except (OSError, ValueError, KeyError):
            return self.reply(502, "Login failed. Restart from the application.")
        # In production, map (ORIGIN, user["sub"]) to a local account and issue a new session.
        self.reply(200, json.dumps(user, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    print("Open http://127.0.0.1:18765/")
    HTTPServer(("127.0.0.1", 18765), Login).serve_forever()
