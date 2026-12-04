// Packs everything under public/ into dist/server/assets.js and copies the Worker.
import fs from 'node:fs';
import path from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp',
  '.woff': 'font/woff', '.ics': 'text/calendar; charset=utf-8',
};

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/server', { recursive: true });

const assets = {};
for (const file of walk('public')) {
  const type = types[path.extname(file)];
  if (!type) continue;
  const key = '/' + path.relative('public', file).split(path.sep).join('/');
  assets[key] = { type, data: fs.readFileSync(file).toString('base64') };
}

fs.writeFileSync('dist/server/assets.js', 'export const assets=' + JSON.stringify(assets) + ';');
fs.copyFileSync('server/worker.js', 'dist/server/index.js');
fs.copyFileSync('server/database.js', 'dist/server/database.js');
console.log(`Built invitation (${Object.keys(assets).length} files) and RSVP worker.`);
