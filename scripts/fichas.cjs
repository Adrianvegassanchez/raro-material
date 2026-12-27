// Desde la raíz, con scripts/preview.py sirviendo dist en el puerto 4173.
const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright')
const origin = 'http://127.0.0.1:4173'

async function gallery(page, anchors) {
  const sources = new Set()
  for (const id of anchors) {
    await page.locator('#' + id + ' summary').click()
    assert.equal(await page.locator('details[open]').getAttribute('id'), id)
    const buttons = page.locator('details[open] .shot')
    assert.equal(await buttons.count(), 2)
    for (const button of await buttons.all()) {
      const expected = await button.locator('img').evaluate((i) => i.src)
      sources.add(expected)
      await button.click()
      await page.waitForSelector('dialog[open]')
      const src = () =>
        page.locator('#zoom').evaluate(async (img) => {
          await img.decode()
          return img.src
        })
      assert.equal(await src(), expected)
      await page.keyboard.press('ArrowRight')
      assert.notEqual(await src(), expected)
      await page.keyboard.press('ArrowLeft')
      assert.equal(await src(), expected)
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('dialog[open]').count(), 0)
    }
  }
  assert.equal(sources.size, 6)
}

async function cover(page, slug, url, first, last) {
  const get = (selector) => page.locator(selector)
  await page.goto(origin + '/' + slug)
  await page.evaluate(() => document.fonts.ready)
  const buttons = get('a.btn')
  assert.deepEqual(await buttons.evaluateAll((links) => links.map((a) => a.href)), [url, url])
  for (const target of [last, first]) {
    await get('main a[href="#' + target + '"]').tap()
    await page.waitForSelector('#' + target + '[open]')
  }
  await get('.more').tap()
  await page.waitForURL('**#prueba')
}

async function timbo(page) {
  const get = (selector) => page.locator(selector)
  await cover(page, 'timbo', 'https://timboapp.pages.dev/', 'grupo', 'solo')
  assert.equal(await get('#active img, #active svg').count(), 0)
  const slots = get('.slot')
  await get('#active').dragTo(slots.nth(1))
  assert.equal(await get('.correct b').textContent(), '1995')
  await get('#next').tap()
  await page.keyboard.press('1')
  assert.equal(await get('.incorrect').count(), 1)
  assert.equal(await get('.correct b').textContent(), '2007')
  await get('#next').tap()
  await slots.first().tap()
  assert.equal(await get('.correct b').textContent(), '1982')
  await get('#next').tap()
  assert.equal(await get('#serial').textContent(), '01 / 03')
  await gallery(page, ['grupo', 'pase', 'solo'])
}

async function lights(page) {
  const get = (selector) => page.locator(selector)
  await cover(page, 'when-the-lights-die', 'https://when-the-lights-die.pages.dev/', 'huecos', 'velas')
  const feet = () =>
    get('.figure').evaluateAll((nodes) =>
      nodes.map(
        (node) => node.getBoundingClientRect().bottom - node.closest('.room').getBoundingClientRect().top,
      ),
    )
  for (const [round, moved] of [1, 0, 2].entries()) {
    const initial = await feet()
    await get('#action').tap()
    await page.waitForSelector('[data-phase=dark]')
    assert.equal(await get('.arch:enabled').count(), 0)
    await page.waitForSelector('[data-phase=choose]')
    const after = await feet()
    assert.deepEqual(
      after.map((v, i) => v > initial[i]),
      [0, 1, 2].map((i) => i === moved),
    )
    if (round === 0) await page.keyboard.press('2')
    else await get('.arch').last().tap()
    await page.waitForSelector('[data-phase=result]')
    assert.equal(await get('.miss').count(), round === 1 ? 1 : 0)
    assert.equal(await get('.moved').count(), 1)
    await get('#compare').tap()
    assert.deepEqual(await feet(), initial)
    await get('#compare').tap()
    assert.deepEqual(await feet(), after)
    await get('#action').tap()
  }
  assert.equal(await get('#round').textContent(), '01 / 03')
  await gallery(page, ['huecos', 'velas', 'escucha'])
}

async function run(engine) {
  const browser = await engine.launch()
  try {
    for (const width of [390, 1440]) {
      const errors = []
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        hasTouch: true,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(5000)
      page.on('pageerror', (err) => errors.push(err.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await timbo(page)
      await lights(page)
      assert.deepEqual(errors, [])
      console.log(engine.name(), width, 'TIMBO! y When the Lights Die OK')
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

;(async () => {
  await run(chromium)
  await run(webkit)
})()
