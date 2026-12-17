"""Serves the Panel de Proyectos web UI with a fake backend, to capture portfolio screenshots.

The panel normally runs inside pywebview and asks Python for its state through window.pywebview.api.
This server hands out the panel's own web/ folder unchanged, except that index.html and mascota.html
get mock.js injected first: it answers every API call with fictitious data (no real projects, mail,
calendar, cameras or home devices).

    python scripts/panel-demo/serve.py [port] [panel web folder]

Then open http://127.0.0.1:8790/index.html?tema=oscuro#monitor (tema=claro|oscuro, hash = view).
"""
import http.server
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
PUERTO = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
WEB = Path(sys.argv[2]) if len(sys.argv) > 2 else AQUI.parents[2] / "panel-proyectos" / "web"
INYECTAR = b'<script src="/__demo/mock.js"></script>'


class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        ruta = self.path.split("?")[0].split("#")[0]
        if ruta.startswith("/__demo/"):
            archivo = AQUI / ruta[len("/__demo/"):]
            return self._enviar(archivo.read_bytes(), "text/javascript; charset=utf-8") if archivo.is_file() else self.send_error(404)
        if ruta in ("/", "/index.html", "/mascota.html"):
            html = (WEB / ("index.html" if ruta == "/" else ruta[1:])).read_bytes()
            i = html.find(b"<head>") + len(b"<head>")
            return self._enviar(html[:i] + INYECTAR + html[i:], "text/html; charset=utf-8")
        return super().do_GET()

    def _enviar(self, datos, tipo):
        self.send_response(200)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print(f"Panel demo en http://127.0.0.1:{PUERTO}/index.html  (web: {WEB})", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), Manejador).serve_forever()
