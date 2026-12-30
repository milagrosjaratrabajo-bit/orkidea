// node miniatura.js -> out/miniatura.png (1280x720 para YouTube)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY); await p.evaluate(() => window.renderAt(1));
  const url = await p.evaluate(() => { const k = document.createElement('canvas'); k.width = 1280; k.height = 720; const c = k.getContext('2d'); c.scale(2 / 3, 2 / 3); const t = 1.4;
    B.draw(c, 'prado', t); D.animal(c, 'elefante', { x: 1540, y: 1045, s: 1.4, t, eyes: 'open', look: -0.5, mouth: 0.6, trunk: 0, armL: 0.2, armR: 0.2 });
    D.animal(c, 'vaca', { x: 960, y: 1150, s: 1.45, t, look: 0, armL: 0.2, armR: 0.2, mouth: 0.5 }); B.bush(c, 1010, 1180, 1.35); B.flower(c, 1540, 1065, 2.7, '#ff5d5d', 0.05);
    D.pio(c, { x: 370, y: 1040, s: 2.1, t, mouth: 0.9, look: 0.6, armL: 1.9, armR: 1.9 });
    LETTERS(c, '¿QUIÉN SE', 960, 200, 165, 9, 0); LETTERS(c, 'ESCONDE?', 960, 395, 195, 9, 0); return k.toDataURL('image/png'); });
  fs.writeFileSync(path.join(__dirname, 'out/miniatura.png'), Buffer.from(url.split(',')[1], 'base64')); await br.close(); srv.close();
});
