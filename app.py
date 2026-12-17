"""Локальный HTTP-сервер. Запуск: python app.py"""
import json
import sqlite3
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

import db

STATIC = {"/": ("index.html", "text/html"), "/style.css": ("style.css", "text/css"),
          "/app.js": ("app.js", "text/javascript"), "/landscape.svg": ("landscape.svg", "image/svg+xml"),
          "/logo.svg": ("logo.svg", "image/svg+xml")}


class Handler(BaseHTTPRequestHandler):
    def send(self, body, mime="application/json", status=200):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime+"; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(body)

    def handle_api(self, write=False):
        url = urlsplit(self.path)
        args = parse_qs(url.query)
        hosts = {f"{host}:{self.server.server_port}" for host in ("127.0.0.1", "localhost")}
        if self.headers.get("Host") not in hosts:
            return self.send({"error": "Доступ только с этого компьютера"}, status=403)
        try:
            if write and url.path.startswith("/api/"):
                origin = self.headers.get("Origin")
                if origin and origin != "http://" + self.headers["Host"]:
                    return self.send({"error": "Запрос с другого сайта"}, status=403)
                size = int(self.headers.get("Content-Length", 0))
                if self.headers.get_content_type() != "application/json" or not 0 < size <= 16384:
                    return self.send({"error": "Ожидается JSON до 16 КБ"}, status=400)
                data = json.loads(self.rfile.read(size))
                if not isinstance(data, dict):
                    raise TypeError
                db.mutate(url.path[5:], data)
                return self.send({"ok": True})
            if not write:
                if url.path in STATIC:
                    name, mime = STATIC[url.path]
                    return self.send((db.ROOT / "static" / name).read_bytes(), mime)
                if url.path == "/api/overview":
                    return self.send(db.overview(args["month"][0]))
                if url.path == "/api/example":
                    return self.send(db.example(args["name"][0]))
                if url.path == "/api/table":
                    return self.send(db.table_data(args["name"][0]))
            self.send({"error": "Адрес не найден"}, status=404)
        except (KeyError, TypeError, OverflowError, json.JSONDecodeError, sqlite3.IntegrityError):
            self.send({"error": "Проверьте поля и связи между записями"}, status=400)
        except ValueError as exc:
            self.send({"error": str(exc)}, status=400)
        except sqlite3.Error:
            self.send({"error": "Ошибка базы данных. Повторите попытку."}, status=500)

    def do_GET(self):
        self.handle_api()

    def do_POST(self):
        self.handle_api(True)


if __name__ == "__main__":
    db.initialize()
    # Windows может разрешить двум процессам обслуживать один порт.
    if sys.platform == "win32":
        ThreadingHTTPServer.allow_reuse_address = False
    # Если порт уже занят, ОС выберет свободный для этой копии проекта.
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8000), Handler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    address = f"http://127.0.0.1:{server.server_port}/"
    print(f"Поток — {address}  (Ctrl+C для остановки)", flush=True)
    if "--open" in sys.argv:
        webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
