// Сквозная проверка через НАСТОЯЩУЮ облачную базу: два телефона и ПК синхронизируются
import fs from 'fs';
import { chromium } from 'playwright';
const conf = JSON.parse(fs.readFileSync(new URL('../web/supabase.json', import.meta.url)));
const H = { apikey: conf.key, Authorization: `Bearer ${conf.key}`, 'Content-Type': 'application/json' };
const URL_ = 'file://' + new URL('../web/index.html', import.meta.url).pathname;
const PH = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const results = []; const errs = [];
const ok = (c, m) => { results.push(`${c ? 'OK  ' : 'FAIL'} ${m}`); };
const title = `E2E проверка облака ${Date.now() % 100000}`;
const b = await chromium.launch();
const page = async (opts) => { const c = await b.newContext(opts); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e))); await p.goto(URL_); return p; };
const login = async (p, l, pin) => { await p.getByLabel('Табельный номер').fill(l); await p.getByLabel('PIN-код').fill(pin); await p.getByRole('button', { name: 'Войти', exact: true }).click(); await p.waitForTimeout(600); };
const badge = async (p, pc) => { try { await p.locator('header').getByText(pc ? 'Общая облачная база · телефон и ПК синхронно' : 'База', { exact: true }).waitFor({ timeout: 20000 }); return true; } catch { return false; } };
try {
  const A = await page(PH); const B = await page(PH); const PC = await page({ viewport: { width: 1440, height: 900 } });
  ok(await badge(A), 'Телефон A подключился к облачной базе');
  ok(await badge(B), 'Телефон B подключился к облачной базе');
  ok(await badge(PC, true), 'ПК подключился к облачной базе');
  await login(A, '1001', '1111'); await login(B, '1001', '1111');
  ok(await B.getByText('Асанали').count() > 0, 'Вход Асанали Б. по данным из облака');
  await B.locator('.phone nav').getByRole('button', { name: 'Заявки', exact: true }).click(); await B.waitForTimeout(500);
  const t0 = Date.now();
  await A.locator('.phone nav').getByRole('button', { name: 'Создать', exact: true }).click(); await A.waitForTimeout(400);
  await A.getByRole('button', { name: 'Проблема', exact: true }).click(); await A.waitForTimeout(300);
  await A.getByLabel('Наименование').fill(title);
  await A.getByLabel('Категория').selectOption('Складское оборудование');
  await A.getByLabel('Место').fill('Тестовая зона');
  await A.getByPlaceholder('Что случилось и как').fill('Автоматическая проверка синхронизации, будет удалена.');
  await A.getByRole('button', { name: 'Отправить заявку', exact: true }).click();
  let seen = false; try { await B.getByText(title).first().waitFor({ timeout: 15000 }); seen = true; } catch { /* нет */ }
  ok(seen, `Телефон B увидел заявку с телефона A через облако за ${((Date.now() - t0) / 1000).toFixed(1)} с`);
  const r = await fetch(`${conf.url}/rest/v1/fp_docs?select=id,data&col=eq.fp_tickets&data->>title=eq.${encodeURIComponent(title)}`, { headers: H });
  const rows = await r.json();
  ok(rows.length === 1, `Заявка записана в Supabase (${rows.map((x) => x.id).join(',')})`);
  const nr = rows.length ? await (await fetch(`${conf.url}/rest/v1/fp_docs?select=id&col=eq.fp_notifs&data->>ticketId=eq.${rows[0].id}`, { headers: H })).json() : [];
  ok(nr.length > 0, `Уведомления администратору записаны в облако (${nr.length})`);
  await A.screenshot({ path: 'e2e-phoneA.png' }); await B.screenshot({ path: 'e2e-phoneB.png' }); await PC.screenshot({ path: 'e2e-pc.png' });
  for (const x of rows) {
    await fetch(`${conf.url}/rest/v1/fp_docs?col=eq.fp_tickets&id=eq.${x.id}`, { method: 'DELETE', headers: H });
    await fetch(`${conf.url}/rest/v1/fp_docs?col=eq.fp_notifs&data->>ticketId=eq.${x.id}`, { method: 'DELETE', headers: H });
  }
  const left = await (await fetch(`${conf.url}/rest/v1/fp_docs?select=id&col=eq.fp_tickets&data->>title=eq.${encodeURIComponent(title)}`, { headers: H })).json();
  ok(left.length === 0, 'Тестовая заявка удалена из облака');
} catch (e) { ok(false, 'исключение: ' + e); }
ok(errs.length === 0, `Без ошибок страницы ${errs.slice(0, 2).join(' | ')}`);
await b.close();
console.log(results.join('\n'));
fs.writeFileSync('e2e-report.txt', results.join('\n') + '\n');
if (results.some((x) => x.startsWith('FAIL'))) process.exit(1);
