/**
 * صور كروت القوالب ← public/templates/cards (‎704 و 480)، وأختام جوالات الهبوط ← public/templates/seals.
 * وأول لقطة من كل دعوة تجريبية ← public/templates/previews (لنافذة المعاينة).
 * بتنصوّر من /dev/templates. شغّلوه إذا تغيّر قالب أو درجته الأولى: npm run dev وبعدها npm run cards
 * CHROME مسار المتصفح، و BASE عنوان السيرفر.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const CHROME = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
if (!CHROME) throw new Error('حددوا مسار كروم بمتغير CHROME');
const SEALS = ['silk', 'sea', 'peacock', 'lanterns'];
const PORT = 9391;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'momento-cards-'))}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
try {
  let tab;
  for (let i = 0; i < 50 && !tab; i++) tab = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json(), () => sleep(200));
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  const waiting = new Map();
  let id = 0;
  socket.onmessage = (e) => {
    const { id: key, result } = JSON.parse(e.data);
    waiting.get(key)?.(result);
    waiting.delete(key);
  };
  const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), socket.send(JSON.stringify({ id, method, params }))));
  const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const shoot = async ([x, y, width, height]) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale: 1 }, captureBeyondViewport: true })).data, 'base64');

  await send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 2, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.enable');
  await send('Page.navigate', { url: `${BASE}/dev/templates` });
  for (let i = 0; i < 100 && !(await run(`document.readyState==='complete'&&[...document.querySelectorAll('main section[data-slug]')].filter(s=>s.offsetWidth).length>10`)); i++) await sleep(200);

  // أول درجة من كل قالب، بعرض 352 (الحقيقي على الكمبيوتر) وبدون زوايا مدوّرة
  const cards = await run(`(async()=>{
    const s=document.createElement('style');s.textContent='nextjs-portal,main section>div>a:not(:first-child){display:none!important}main section>div{display:block!important}main section>div>a{display:block!important;width:352px!important;border-radius:0!important;box-shadow:none!important}';document.head.append(s);
    await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));await document.fonts.ready;await new Promise(r=>setTimeout(r,600));
    return [...document.querySelectorAll('main section[data-slug]')].map(s=>{const r=s.querySelector('a').getBoundingClientRect();return{slug:s.dataset.slug,art:s.dataset.art,size:[r.width,r.height],box:[r.left+scrollX,r.top+scrollY,352,528]}})})()`);
  for (const dir of ['cards', 'seals', 'previews']) mkdirSync(`public/templates/${dir}`, { recursive: true });
  if (cards.some(({ size }) => size[0] !== 352 || Math.abs(size[1] - 528) > 1)) throw new Error('مقاس الكروت غلط، الصفحة لسا ما ثبتت');
  for (const { slug, box } of cards) {
    const png = await shoot(box);
    await sharp(png).webp({ quality: 80, effort: 6 }).toFile(`public/templates/cards/${slug}.webp`);
    await sharp(png).resize(480).webp({ quality: 78, effort: 6 }).toFile(`public/templates/cards/${slug}-sm.webp`);
  }

  // الأختام لحالها على خلفية شفافة، بهامش 20% للظل (نفس الهامش بـ PhoneCover)
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await run(`{const s=document.createElement('style');s.textContent='html,body,main,main *{overflow:visible!important}html,body,main{background:none!important}main *{visibility:hidden}.live-seal,.live-seal *{visibility:visible}';document.head.append(s)}`);
  for (const { slug, art } of cards.filter((c) => SEALS.includes(c.art))) {
    const box = await run(`(()=>{const r=document.querySelector('[data-slug="${slug}"] .live-seal').getBoundingClientRect(),m=r.width*.2;return[r.left+scrollX-m,r.top+scrollY-m,r.width+2*m,r.width+2*m]})()`);
    await sharp(await shoot(box)).resize(420, 420).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`public/templates/seals/${art}.webp`);
  }

  // أول لقطة من الدعوة التجريبية، بمقاس الجوال تبع DemoFrame
  await send('Emulation.setDefaultBackgroundColorOverride');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 731, deviceScaleFactor: 2, mobile: false });
  for (const { slug } of cards) {
    await send('Page.navigate', { url: `${BASE}/templates/${slug}/demo` });
    const settled = `location.pathname==='/templates/${slug}/demo'&&document.readyState==='complete'&&!!document.querySelector('button')&&!document.querySelector('canvas[data-scene]:not([data-drawn])')&&document.fonts.status==='loaded'`;
    let ok = false;
    for (let i = 0; i < 150 && !ok; i++) if (!(ok = await run(settled))) await sleep(100);
    if (!ok) throw new Error(`الدعوة التجريبية ما جهزت: ${slug}`);
    await run(`{const s=document.createElement('style');s.textContent='nextjs-portal{display:none!important}';document.head.append(s)}`);
    await sleep(500);
    await sharp(await shoot([0, 0, 390, 731])).resize(576, 1080, { fit: 'cover' }).webp({ quality: 78, effort: 6 }).toFile(`public/templates/previews/${slug}.webp`);
  }
  console.log(`${cards.length} كرت، ${SEALS.length} أختام، ${cards.length} معاينة`);
  socket.close();
} finally {
  chrome.kill();
}
