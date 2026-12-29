"""Run the local WOG Graphite site at http://127.0.0.1:5490/."""
import argparse
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 128


class PreviewHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        # Match the published routes while preserving filters and the skin query.
        url = urlsplit(self.path)
        path = url.path
        if path.endswith(".html") and Path(self.translate_path(path)).is_file():
            target = path[:-10] if path.endswith("/index.html") else path[:-5]
            self.send_response(307)
            self.send_header("Location", "/" + target.lstrip("/") + ("?" + url.query if url.query else ""))
            self.end_headers()
            return None
        if not path.endswith("/") and Path(self.translate_path(path) + ".html").is_file():
            self.path = url._replace(path=path + ".html").geturl()
        return super().send_head()

    def end_headers(self):
        # Revalidate home pages on skin changes while keeping artwork and video cached.
        if self.path.partition("?")[0].endswith(("/", ".html")):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Preview the WOG skins on this computer.")
    parser.add_argument("--port", type=int, default=5490, help="Local port (default 5490)")
    parser.add_argument("--open", action="store_true", help="Open the URL in your default browser")
    args = parser.parse_args()
    site = Path(__file__).resolve().parent / "site"
    handler = partial(PreviewHandler, directory=str(site))
    try:
        server = PreviewServer(("127.0.0.1", args.port), handler)
    except OSError as error:
        parser.exit(1, f"Cannot start preview on port {args.port}: {error}\nTry another port with --port 5501.\n")
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"WOG preview  {url}  (Ctrl+C to stop)", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
