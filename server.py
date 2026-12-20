import http.server
import json
import os
import socketserver
import urllib.parse

from backend.db import init_db
from backend.routes import handle_api

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


class TokoKitaHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def _send_json(self, status, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(raw)

    def _read_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return {}

    def _dispatch_api(self, method):
        parsed = urllib.parse.urlparse(self.path)
        query = urllib.parse.parse_qs(parsed.query)
        body = self._read_body() if method in ("POST", "PUT", "PATCH") else {}
        try:
            status, payload = handle_api(method, parsed.path, query, body)
        except Exception as exc:
            status, payload = 500, {"error": str(exc)}
        self._send_json(status, payload)

    def do_OPTIONS(self):
        self._send_json(204, {})

    def do_GET(self):
        if self.path.startswith("/api/"):
            return self._dispatch_api("GET")
        if self.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/"):
            return self._dispatch_api("POST")
        self.send_error(405)

    def do_PUT(self):
        if self.path.startswith("/api/"):
            return self._dispatch_api("PUT")
        self.send_error(405)

    def do_PATCH(self):
        if self.path.startswith("/api/"):
            return self._dispatch_api("PATCH")
        self.send_error(405)

    def do_DELETE(self):
        if self.path.startswith("/api/"):
            return self._dispatch_api("DELETE")
        self.send_error(405)


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", "8080"))
    print(f"TokoKita Fullstack Server berjalan di http://localhost:{port}")
    with ReusableTCPServer(("127.0.0.1", port), TokoKitaHandler) as httpd:
        httpd.serve_forever()
