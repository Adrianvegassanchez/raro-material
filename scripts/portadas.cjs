const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');
const origin = process.env.SITE || 'http://127.0.0.1:4173/';
const covers = '#catalogo .cover img';

async function check(browser, width, deviceScaleFactor, offline) {
  const page = await browser.newPage({
    viewport: {width, height: 900}, deviceScaleFactor, reducedMotion: 'reduce'
  });
  try {
    const originals = [];
    page.on('request', request => {
      if (/\/arte\/(fierro|vigilia|timbo)\.png$/.test(request.url())) originals.push(request.url());
    });
    if (offline) await page.route('**/arte/**', route => route.abort('failed'));
    await page.goto(origin);
    await page.waitForFunction(selector => {
      const imgs = [...document.querySelectorAll(selector)];
      return imgs.length === 3 && imgs.every(img => img.complete && img.naturalWidth);
    }, covers, {timeout: 15000});
    const images = await page.locator(covers).evaluateAll(nodes => Promise.all(nodes.map(async img => {
      await img.decode();
      const rect = img.getBoundingClientRect();
      const backup = img.currentSrc.startsWith('data:image/jpeg;base64,');
      if (backup) {
        // En <picture> naturalWidth puede tener aplicada la densidad de la fuente anterior.
        const jpeg = new Image();
        jpeg.src = img.currentSrc;
        await jpeg.decode();
        if (jpeg.naturalWidth !== 192 || jpeg.naturalHeight !== 128) throw Error('Miniatura incorrecta');
      }
      return {
        game: img.closest('.cover').dataset.game,
        file: backup ? 'reserva' : img.currentSrc.split('/').pop(),
        ratio: rect.width / rect.height
      };
    })));
    for (const img of images) {
      assert(Math.abs(img.ratio - 1.5) < 0.01, img.game);
      if (offline) {
        assert.equal(img.file, 'reserva');
      } else {
        assert(img.file.startsWith(img.game + '-'));
        assert.match(img.file, /-(480|960|1200)\.webp$/);
        if (deviceScaleFactor === 1) assert.equal(img.file, img.game + '-480.webp');
      }
    }
    assert.deepEqual(originals, []);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log(browser.browserType().name(), width, images.map(img => img.file).join(', '));
  } finally {
    await page.close();
  }
}

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const [width, scale] of [[390, 3], [820, 2], [1920, 1]]) {
        await check(browser, width, scale, false);
        await check(browser, width, scale, true);
      }
    } finally {
      await browser.close();
    }
  }
})();
