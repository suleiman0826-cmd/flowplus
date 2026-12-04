// Проверка НАСТОЯЩЕГО APK на эмуляторе Android: приложение подключается к облаку и синхронизируется
import fs from 'fs';
import { _android as android } from 'playwright';
const conf = JSON.parse(fs.readFileSync(new URL('../web/supabase.json', import.meta.url)));
const H = { apikey: conf.key, Authorization: `Bearer ${conf.key}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' };
const res = []; const ok = (c, m) => res.push(`${c ? 'OK  ' : 'FAIL'} [APK] ${m}`);
const title = `APK проверка ${Date.now() % 100000}`;
const ghostId = `PR-T${Date.now() % 100000}`;
let device;
try {
  [device] = await android.devices();
  ok(!!device, `Эмулятор найден: ${device && device.model()}`);
  await device.shell('am start -n kz.flowpulse.app/.MainActivity');
  const wv = await device.webView({ pkg: 'kz.flowpulse.app' }, { timeout: 60000 });
  const page = await wv.page();
  page.setDefaultTimeout(30000);
  await page.locator('header').getByText('База', { exact: true }).waitFor({ timeout: 40000 });
  ok(true, 'Приложение подключилось к облачной базе (индикатор «База»)');
  ok(await page.evaluate(() => /FlowPulseAndroid/.test(navigator.userAgent)) && (await page.locator('header').getByText('Оба экрана').count()) === 0, 'Режим телефона: без демо-переключателей ролей и режимов');
  await page.getByLabel('Табельный номер').fill('1001'); await page.getByLabel('PIN-код').fill('1111');
  const enter = page.getByRole('button', { name: 'Войти', exact: true });
  try { await enter.click({ timeout: 15000 }); } catch { await enter.dispatchEvent('click'); } /* эмулятор иногда не дорисовывает кадр */
  await page.locator('.phone nav').getByRole('button', { name: 'Создать', exact: true }).waitFor();
  ok(true, 'Вход Асанали Б. по данным из облака');
  fs.writeFileSync('apk-1-home.png', await device.screenshot());
  await page.locator('.phone nav').getByRole('button', { name: 'Создать', exact: true }).click();
  await page.getByRole('button', { name: 'Проблема', exact: true }).click();
  await page.getByLabel('Наименование').fill(title);
  await page.getByLabel('Категория').selectOption('Складское оборудование');
  await page.getByLabel('Место').fill('Тестовая зона');
  await page.getByPlaceholder('Что случилось и как').fill('Проверка APK, будет удалена.');
  await page.getByRole('button', { name: 'Отправить заявку', exact: true }).click();
  await page.waitForTimeout(2500);
  fs.writeFileSync('apk-2-created.png', await device.screenshot());
  const rows = await (await fetch(`${conf.url}/rest/v1/fp_docs?select=id&col=eq.fp_tickets&data->>title=eq.${encodeURIComponent(title)}`, { headers: H })).json();
  ok(rows.length === 1, `Заявка из APK записана в облако (${rows.map((x) => x.id).join(',')})`);
  // заявка «с другого устройства» (напрямую в облако) должна появиться в APK без перезапуска
  const now = Date.now();
  const ghost = { id: ghostId, type: 'problem', title: `Заявка с ПК ${ghostId}`, description: 'Создана на другом устройстве.', category: 'Безопасность', location: 'Тест', status: 'Новая', authorId: 'u1', assigneeId: null, priority: null, deadline: null, createdAt: now, acceptedAt: null, reportedAt: null, completedAt: null, photo: null, before: null, after: null, report: '', adminNote: '', rejectReason: '', delayReason: '', feedback: '', rating: null, reopenCount: 0, solution: '', effect: '', effectHours: 0, effectNote: '', feasibility: '', history: [{ t: now, actor: 'Асанали Б.', role: 'Пользователь', action: 'Создана заявка о проблеме' }] };
  const w = await fetch(`${conf.url}/rest/v1/fp_docs?on_conflict=col,id`, { method: 'POST', headers: H, body: JSON.stringify([{ col: 'fp_tickets', id: ghostId, data: ghost }]) });
  ok(w.ok, 'Запись «с другого устройства» в облако');
  await page.locator('.phone nav').getByRole('button', { name: 'Заявки', exact: true }).click();
  const t0 = Date.now();
  let seen = false; try { await page.getByText(`Заявка с ПК ${ghostId}`).first().waitFor({ timeout: 20000 }); seen = true; } catch { /* нет */ }
  ok(seen, `APK получил заявку с другого устройства в реальном времени за ${((Date.now() - t0) / 1000).toFixed(1)} с`);
  fs.writeFileSync('apk-3-synced.png', await device.screenshot());
  for (const id of [...rows.map((x) => x.id), ghostId]) {
    await fetch(`${conf.url}/rest/v1/fp_docs?col=eq.fp_tickets&id=eq.${id}`, { method: 'DELETE', headers: H });
    await fetch(`${conf.url}/rest/v1/fp_docs?col=eq.fp_notifs&data->>ticketId=eq.${id}`, { method: 'DELETE', headers: H });
  }
  ok(true, 'Тестовые заявки удалены из облака');
} catch (e) { ok(false, 'исключение: ' + String(e).slice(0, 400)); try { fs.writeFileSync('apk-error.png', await device.screenshot()); } catch { /* нет */ } }
try { if (device) await device.close(); } catch { /* нет */ }
console.log(res.join('\n'));
fs.writeFileSync('apk-report.txt', res.join('\n') + '\n');
if (res.some((x) => x.startsWith('FAIL'))) process.exit(1);
