// usage: PWC=<path to playwright-core> node render-card.js menu-card.html menu-card.png
const { chromium } = require(process.env.PWC || 'playwright-core');
const http = require('http'), fs = require('fs');
const [src, out] = process.argv.slice(2);
const srv = http.createServer((q, r) => { r.setHeader('content-type','text/html; charset=utf-8'); r.end(fs.readFileSync(src)); }).listen(0, async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  const overflow = await p.evaluate(() => [...document.querySelectorAll('td,th,h1')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
  await p.locator('.card').screenshot({ path: out });
  console.log('overflow:', JSON.stringify(overflow));
  await b.close(); srv.close();
});
