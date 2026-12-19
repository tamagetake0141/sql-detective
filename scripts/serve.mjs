import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('PORTは1〜65535で指定してください。');
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));

try {
  await stat(path.join(root, 'vendor/sql-wasm.js'));
  await stat(path.join(root, 'vendor/sql-wasm.wasm'));
} catch {
  console.warn('注意: sql.js未配置。npm.cmd install と npm.cmd run setup を実行してください。');
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.sqlite': 'application/octet-stream',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg'
};

http.createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    rel = rel.replace(/\\/g, '/');
    let p = path.resolve(root, '.' + rel);
    const relative = path.relative(root, p);

    if (relative === '..' || relative.startsWith('..' + path.sep) ||
        path.isAbsolute(relative) || rel.split('/').some(s => s.startsWith('.') && s !== '.')) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    if ((await stat(p)).isDirectory()) p = path.join(p, 'index.html');
    const b = await readFile(p);
    res.writeHead(200, {
      'Content-Type': mime[path.extname(p)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(b);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}/ （停止: Ctrl+C）`);
});
