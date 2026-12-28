// Images fixes. Sans argument : une image par scène dans out/stills.
// Avec arguments : node scripts/stills.mjs <dossier> <échelle> <image> <image>…
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const local = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(local) ? local : null;
const [dir = 'out/stills', scale = '1', ...rest] = process.argv.slice(2);
const KEY = [80, 270, 510, 590, 765, 1010, 1240, 1424, 1580, 1745];
const frames = rest.length ? rest.map(Number) : KEY;
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id: 'Raphinha', puppeteerInstance: browser});
const queue = frames.map((frame, i) => ({frame, i}));
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let q; (q = queue.shift()); ) {
    const name = rest.length ? `f${String(q.frame).padStart(4, '0')}.jpg` : `scene-${String(q.i + 1).padStart(2, '0')}.png`;
    await renderStill({serveUrl, composition, frame: q.frame, output: path.join(dir, name), scale: Number(scale), imageFormat: rest.length ? 'jpeg' : 'png', puppeteerInstance: browser, overwrite: true});
  }
}));
await browser.close({silent: true});
console.log('ok', frames.length);
