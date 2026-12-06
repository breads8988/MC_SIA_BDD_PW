// Static server for the demo. Phase 2 adds /login (form + API) and sets a cookie per role.
//   /            -> public/ (standard.html, legacy.html)
//   /shadcn/...  -> ../shadcn-app/dist (build it first: pnpm --filter shadcn-app build)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const port = Number(process.env.PORT ?? 4173);
const publicDir = join(import.meta.dirname, 'public');
const shadcnDistDir = join(import.meta.dirname, '..', 'shadcn-app', 'dist');
const shadcnPrefix = '/shadcn/';

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function resolveFilePath(urlPath) {
  if (urlPath === '/shadcn' || urlPath === shadcnPrefix) {
    return { baseDir: shadcnDistDir, filePath: join(shadcnDistDir, 'index.html') };
  }
  if (urlPath.startsWith(shadcnPrefix)) {
    const relativePath = urlPath.slice(shadcnPrefix.length);
    return { baseDir: shadcnDistDir, filePath: normalize(join(shadcnDistDir, relativePath)) };
  }
  const fileName = urlPath === '/' ? 'standard.html' : urlPath;
  return { baseDir: publicDir, filePath: normalize(join(publicDir, fileName)) };
}

const server = createServer(async (request, response) => {
  const urlPath = new URL(request.url ?? '/', 'http://localhost').pathname;
  const { baseDir, filePath } = resolveFilePath(urlPath);

  if (!filePath.startsWith(baseDir)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  try {
    const body = await readFile(filePath);
    const contentType = contentTypes[extname(filePath)] ?? 'application/octet-stream';
    response.writeHead(200, { 'content-type': contentType }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Demo server: http://127.0.0.1:${port}`);
});
