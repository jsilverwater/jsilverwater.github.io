from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from sys import argv


class PreviewServer(ThreadingHTTPServer):
    # Parallel browsers request the page, fonts, CSS and JS in one burst.
    request_queue_size = 128


handler = partial(SimpleHTTPRequestHandler, directory="out")
port = int(argv[1]) if len(argv) > 1 else 4174
with PreviewServer(("127.0.0.1", port), handler) as server:
    server.serve_forever()
