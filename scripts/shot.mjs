// Снимки страниц: node scripts/shot.mjs <папка> <ширина> <имя=url> ...
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const [out, w, ...pages] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
await Promise.all(pages.map(async (p) => {
  const [n, ...u] = p.split('='), page = await b.newPage();
  await page.setViewport({ width: +w, height: +w < 600 ? 812 : 900 });
  await page.goto(u.join('='), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: `${out}/${n}-${w}.png`, fullPage: true });
}));
await b.close();
