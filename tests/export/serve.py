from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PreviewServer(ThreadingHTTPServer):
    # Parallel browsers request the page, fonts, CSS and JS in one burst.
    request_queue_size = 128


handler = partial(SimpleHTTPRequestHandler, directory="out")
with PreviewServer(("127.0.0.1", 4174), handler) as server:
    server.serve_forever()
