// Проверка НАСТОЯЩЕЙ программы для Windows (собранный FlowPulse.exe): подключение к облаку и вход
import fs from 'fs';
import { _electron as electron } from 'playwright';
const res = []; const ok = (c, m) => res.push(`${c ? 'OK  ' : 'FAIL'} [Windows] ${m}`);
let app;
try {
  app = await electron.launch({ executablePath: 'desktop/dist/win-unpacked/FlowPulse.exe' });
  const win = await app.firstWindow();
  win.setDefaultTimeout(30000);
  ok((await win.title()).includes('FlowPulse'), `Окно программы открыто: «${await win.title()}»`);
  await win.locator('header').getByText('Общая облачная база · телефон и ПК синхронно', { exact: true }).waitFor({ timeout: 40000 });
  ok(true, 'Программа подключилась к облачной базе');
  await win.locator('header').getByRole('button', { name: 'Компьютерная программа (ПК Админ-панель)' }).click();
  await win.getByLabel('Табельный номер').fill('2001'); await win.getByLabel('PIN-код').fill('3333');
  await win.getByRole('button', { name: 'Войти', exact: true }).click();
  await win.getByText('Амир Д.').first().waitFor();
  ok(true, 'Вход сотрудника Амир Д. по данным из облака');
  const ids = await win.evaluate(() => (document.body.innerText.match(/\b(PR|KZ)-\d{3}\b/g) || []).length);
  ok(ids > 0, `Видны заявки из облака (${ids})`);
  await win.screenshot({ path: 'win-1.png' });
} catch (e) { ok(false, 'исключение: ' + String(e).slice(0, 400)); }
try { if (app) await app.close(); } catch { /* нет */ }
console.log(res.join('\n'));
fs.writeFileSync('win-report.txt', res.join('\n') + '\n');
if (res.some((x) => x.startsWith('FAIL'))) process.exit(1);
