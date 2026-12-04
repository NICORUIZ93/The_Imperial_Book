// Revisión visual: captura catálogo y una lección en oscuro/claro, desktop/móvil.
// Uso: node scripts/visual-review.mjs  (requiere el dev server en :4200)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:4200';
const OUT = '/tmp/visual-review';
mkdirSync(OUT, { recursive: true });

const pages = [
  { name: 'catalogo', url: '/' },
  { name: 'leccion', url: '/curso/foundations/0' },
];
const viewports = [
  { name: 'desktop', width: 1366, height: 900 },
  { name: 'movil', width: 390, height: 844 },
];
const themes = ['dark', 'light'];

const browser = await chromium.launch();
let shots = 0;
for (const vp of viewports) {
  for (const theme of themes) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    // Fijar el tema antes de cargar la app.
    await page.addInitScript(t => localStorage.setItem('imperial-book-theme', t), theme);
    for (const p of pages) {
      await page.goto(`${BASE}${p.url}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.waitForTimeout(2500);
      const file = `${OUT}/${p.name}-${vp.name}-${theme}.png`;
      try {
        await page.screenshot({ path: file, fullPage: false, timeout: 10000, animations: 'disabled' });
        shots++;
        console.log('capturado', file);
      } catch (e) {
        console.log('FALLO captura', file, '-', e.message.split('\n')[0]);
      }
    }
    await ctx.close();
  }
}
await browser.close();
console.log(`\n${shots} capturas en ${OUT}`);
