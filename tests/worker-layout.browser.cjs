// Run against the local demo with Playwright available in the module path:
// PLAYWRIGHT_MODULE=/path/to/playwright node --test tests/worker-layout.browser.cjs
const assert = require('node:assert/strict')
const { mkdir } = require('node:fs/promises')
const { join } = require('node:path')
const { after, before, test } = require('node:test')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright')

const origin = process.env.DASEF_DEMO_URL ?? 'http://127.0.0.1:4392'
const screenshots = process.env.DASEF_SCREENSHOTS
const viewports = [
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1305 },
  { width: 2560, height: 1440 },
  { width: 390, height: 844 },
]
const tabs = ['Inicio', 'Trabajos', 'Disponibles', 'Vehículo']
let browser

before(async () => {
  if (screenshots) await mkdir(screenshots, { recursive: true })
  browser = await chromium.launch({ args: ['--disable-webgl'] })
})

after(async () => {
  await browser?.close()
})

for (const viewport of viewports) {
  const size = `${viewport.width}x${viewport.height}`
  for (const entry of ['directa', 'desde-15']) {
    test(`Trabajador conserva su anchura útil en ${size}, entrada ${entry}`, async () => {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
      try {
        if (entry === 'directa') {
          await page.goto(origin + '/demo/trabajador')
        } else {
          await page.goto(origin + '/presentacion?diapositiva=15')
          await page.getByRole('link', { name: 'Ver mapa operativo', exact: true }).click()
          const header = page.locator('.topbar')
          if (viewport.width < 980) {
            await header.getByRole('button', { name: 'Abrir navegación' }).click()
          }
          await header.getByRole('link', { name: 'Trabajador', exact: true }).click()
          await page.waitForURL(url => url.pathname === '/demo/trabajador' && url.searchParams.get('desde') === '15')
          assert.equal(await page.getByRole('link', { name: 'Volver a diapositiva 15' }).count(), 1)
        }

        await page.evaluate(() => document.fonts.ready)
        const main = page.locator('main.worker-workspace')
        const nav = page.getByRole('navigation', { name: 'Navegación de la jornada' })

        for (const [index, tab] of tabs.entries()) {
          const button = nav.getByRole('button', { name: tab, exact: true })
          await button.click()
          assert.equal(await button.getAttribute('aria-pressed'), 'true')
          const pane = main.locator('.task-pane:not([hidden])')
          await pane.waitFor()

          const sizes = await main.evaluate(element => {
            const styles = getComputedStyle(element)
            const inlinePadding = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight)
            return {
              expected: Math.min(900, document.querySelector('.header-layout').clientWidth),
              usable: element.clientWidth - inlinePadding,
              panel: element.querySelector('.task-pane:not([hidden])').getBoundingClientRect().width,
              globalNavigation: document.querySelectorAll('.topnav a').length,
            }
          })

          assert.ok(sizes.usable >= sizes.expected - 1,
            `${tab}: anchura útil ${sizes.usable}px de ${sizes.expected}px esperados`)
          assert.ok(sizes.panel >= sizes.usable - 1,
            `${tab}: el panel ocupa ${sizes.panel}px de ${sizes.usable}px útiles`)
          assert.equal(sizes.globalNavigation, 8)

          if (screenshots) {
            await page.screenshot({
              path: join(screenshots, `${size}-${entry}-${index + 1}.png`),
              fullPage: true,
            })
          }
        }
      } finally {
        await page.close()
      }
    })
  }
}
