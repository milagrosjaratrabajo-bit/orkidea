// node miniatura.js -> out/miniatura.png (1280x720 para YouTube)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY); await p.evaluate(() => window.renderAt(1));
  const url = await p.evaluate(() => { const k = document.createElement('canvas'); k.width = 1280; k.height = 720; const c = k.getContext('2d'); c.scale(2 / 3, 2 / 3); const t = 1.4;
    B.draw(c, 'fiesta', t); c.save(); c.translate(960, 640); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(255,224,102,.55)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1300, i / 16 * 6.283, (i + 0.5) / 16 * 6.283); c.fill(); } c.restore();
    const E = [['#ff5757', '#ff9a9a', 'rayo', 220], ['#3b9cf5', '#94ccff', 'ala', 520], ['#40bf5a', '#93e6a3', 'pesa', 1400], ['#ffc928', '#ffe88f', 'estrella', 1700]];
    for (const [col, lt, ic, x] of E) { c.save(); c.translate(x, 1030); c.scale(1.45, 1.45); D.blob(c, [[-115, -30], [-150, -120], [-110, -250], [0, -320], [110, -250], [150, -120], [115, -30], [0, 8]], col, 9); D.ell(c, 0, -122, 76, 76, lt, 0); c.translate(0, -122); D.icon(c, ic); c.restore(); }
    D.pio(c, { x: 960, y: 1050, s: 2.7, t, mouth: 0.9, armL: 0.7, armR: 2.6, cape: '#e63946', mask: '#e63946', emblem: 'rayo' });
    LETTERS(c, 'PÍO SUPERHÉROE', 960, 225, 178, 9, 0); return k.toDataURL('image/png'); });
  fs.writeFileSync(path.join(__dirname, 'out/miniatura.png'), Buffer.from(url.split(',')[1], 'base64')); await br.close(); srv.close();
});
