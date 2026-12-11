/**
 * THE STATIC SERVER.
 *
 * The audits read the built output the way a reader reads it: over HTTP.
 * The server serves the `dist` directory, maps a clean path to the file
 * behind it, and answers 404 for a path the build does not carry.
 *
 * The port is picked by the operating system, so an audit run never
 * collides with a server that is already running.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

/** The content type per file extension. */
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

/**
 * The file a request path names.
 *
 * A path that ends in a slash names the index file of that directory,
 * because the build writes every route as `route/index.html`.
 *
 * @param {string} root the directory the server serves.
 * @param {string} pathname the path the reader asked for.
 * @returns {string | null} the file to send, or null when there is none.
 */
export function fileFor(root, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  // A path that climbs out of the served directory is not a route.
  const candidate = path.resolve(root, `.${path.posix.normalize(decoded)}`);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) return null;

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const index = path.join(candidate, 'index.html');
    return fs.existsSync(index) ? index : null;
  }

  return fs.existsSync(candidate) ? candidate : null;
}

/**
 * Starts the server.
 *
 * @param {string} root the directory to serve.
 * @returns {Promise<{ url: string, close: () => Promise<void> }>}
 */
export function startServer(root) {
  // The root may carry a trailing slash. It is resolved once, so every
  // path is compared against the same directory.
  const directory = path.resolve(root);

  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://127.0.0.1');
    const file = fileFor(directory, pathname);

    if (!file) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'content-type': CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(response);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}
