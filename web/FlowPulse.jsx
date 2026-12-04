import React, { useState, useEffect, useRef } from 'react';
import {
  Package, Truck, AlertTriangle, Lightbulb, CheckCircle2, Clock, User, Shield, Wrench,
  BarChart3, Bell, Camera, RotateCcw, XCircle, Plus, Search, Smartphone, Monitor, Star,
  ArrowRight, FileText, History,
} from 'lucide-react';

/* =========================================================================
   FlowPulse — цифровая Kaizen-система логистического хаба (Алматы)
   СРО №4, дисциплина «Менеджмент», КазНУ им. аль-Фараби

   Архитектура прототипа:
   • db — единая база данных (люди, заявки, уведомления). Мобильное приложение
     и компьютерная программа читают и меняют ОДНИ и те же данные.
   • db сохраняется в localStorage и синхронизируется между вкладками браузера:
     можно открыть телефонный режим в одной вкладке, ПК — в другой.
   • Режим «Оба экрана» показывает телефон и ПК одновременно, с разными
     учётными записями, — изменения видны мгновенно.
   Стиль: тёмно-синие шапки, синие акценты, белые карточки, крупные заголовки.
   Все стили — стандартные классы Tailwind + блок <style> ниже (без
   произвольных значений), поэтому файл работает в любой React-среде.
   ========================================================================= */

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap');
.fp{font-family:'Figtree',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#161616;-webkit-font-smoothing:antialiased}
.fp button,.fp input,.fp select,.fp textarea{font-family:inherit}
.bg-navy{background-color:#05203C}.bg-navy-2{background-color:#0B2D52}.text-navy{color:#05203C}
.bg-brand{background-color:#0062E3}.text-brand{color:#0062E3}.border-brand{border-color:#0062E3}.bg-brand-soft{background-color:#E3EEFF}
.bg-page{background-color:#EFF3F8}.bg-detail{background-color:#F1F2F8}
.text-ink{color:#161616}.bg-ink{background-color:#161616}.text-muted{color:#545860}.text-soft{color:#8CA2C0}
.text-pink{color:#E70866}.bg-pink-soft{background-color:#FFE3EE}.border-pink{border-color:#F7A8C8}
.border-line{border-color:#C1C7CF}.border-hair{border-color:#E0E3E8}.bg-hair{background-color:#E0E3E8}
.shadow-card{box-shadow:0 1px 3px rgba(37,32,31,.10),0 4px 14px rgba(37,32,31,.06)}
.btn-brand{background:#0062E3;color:#fff}.btn-brand:hover{background:#0050B8}
.btn-navy{background:#05203C;color:#fff}.btn-navy:hover{background:#0B2D52}
.btn-ok{background:#00704A;color:#fff}.btn-ok:hover{background:#005C3D}
.btn-line{background:#fff;color:#161616;border:1px solid #C1C7CF}.btn-line:hover{background:#F5F7FA}
.btn-pink{background:#fff;color:#C2185B;border:1px solid #F7A8C8}.btn-pink:hover{background:#FFF0F6}
.fp button:disabled{background:#E0E3E8!important;color:#8A9099!important;border-color:#E0E3E8!important;cursor:not-allowed}
.fp-input{width:100%;border-radius:8px;background:#fff;border:1px solid #C1C7CF;padding:10px 12px;font-size:16px;line-height:24px;color:#161616;outline:none}
.fp-input.pl-10{padding-left:42px}
.navlbl{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:16px}
@media (max-width:400px){.navlbl{font-size:11px;letter-spacing:-.015em}}@media (max-width:380px){.navlbl{font-size:10.5px;letter-spacing:-.03em}}
.fp-input::placeholder{color:#8A9099}
.fp-input:focus{border-color:#0062E3;box-shadow:0 0 0 3px rgba(0,98,227,.22)}
.fp-input.on-navy{border-color:transparent;min-height:48px}
.fp-input.err{border-color:#E70866;box-shadow:0 0 0 3px rgba(231,8,102,.12)}
.fs-13{font-size:13px;line-height:18px}.fs-15{font-size:15px;line-height:22px}.fs-17{font-size:17px;line-height:24px}
.fs-22{font-size:22px;line-height:28px}.fs-28{font-size:28px;line-height:1.12}.fs-34{font-size:34px;line-height:1.05}
.phone{width:390px;height:820px}.win{height:820px}
.tile{width:168px;height:124px}
.no-scrollbar{scrollbar-width:none}.no-scrollbar::-webkit-scrollbar{display:none}
.st{display:inline-flex;align-items:center;border-radius:6px;font-weight:700;white-space:nowrap}
.st-new{background:#E0F4FF;color:#00679E}.st-review{background:#FFF1D6;color:#8A5300}.st-assigned{background:#ECE9FF;color:#4B3FC8}
.st-work{background:#E3EEFF;color:#0050B8}.st-check{background:#FFE9D6;color:#A84300}.st-done{background:#DDF5EC;color:#00704A}
.st-closed{background:#E6E8EB;color:#545860}.st-returned{background:#FFE3EE;color:#C2185B}.st-rejected{background:#FDE2E2;color:#B3261E}
@media (max-width:480px){.guide{display:none}.phone .sbar{display:none}.stage{padding:0!important;gap:16px!important}.phone{width:100%;height:calc(100vh - var(--hdr,56px));height:calc(100dvh - var(--hdr,56px));border-width:0!important;border-radius:0!important;box-shadow:none!important}.phone .screen{border-radius:0!important}.phone .notch{display:none}html.fp-standalone .phone{height:calc(100vh - var(--hdr,56px) - env(safe-area-inset-top));height:calc(100dvh - var(--hdr,56px) - env(safe-area-inset-top))}html.fp-standalone .phone nav{padding-bottom:max(20px,env(safe-area-inset-bottom))}}
@media (prefers-reduced-motion:reduce){.fp *{transition:none!important;animation:none!important}}
`;

const H = 3600000;
const MIN = 60000;
const STORE_KEY = 'flowpulse-kaizen-v3';

const PERSONA = { user: 'u1', admin: 'a1', staff: 's1' };
const ROLE_LABEL = { user: 'Пользователь', admin: 'Администратор', staff: 'Персонал' };
const ROLE_HINT = { user: 'Кладовщик / Логист', admin: 'Руководитель смены / Начальник хаба', staff: 'Инженер / Техник' };

const PROBLEM_CATS = ['Складское оборудование', 'Зона погрузки-разгрузки', 'WMS и IT-системы', 'Транспорт и маршруты', 'Безопасность'];
const KAIZEN_CATS = [...PROBLEM_CATS, 'Организация процессов'];
const LOCATIONS = ['Рампа №1', 'Рампа №2', 'Рампа №3', 'Рампа №4', 'Ворота №3', 'Зона приёмки, ворота №1', 'Сектор B, стеллаж 12', 'Сектор C, ряд 4', 'Зона кросс-докинга', 'Зона комплектации', 'Зона упаковки', 'Парковка ТС', 'Серверная WMS'];
const PRIORITIES = ['Низкий', 'Средний', 'Высокий', 'Критический'];

const PROBLEM_FLOW = ['Новая', 'На рассмотрении', 'Назначен исполнитель', 'Принята в работу', 'На проверке', 'Выполнена', 'Закрыта'];
const KAIZEN_FLOW = ['Новая', 'На рассмотрении', 'Одобрено', 'Запланировано', 'На этапе внедрения', 'На проверке', 'Внедрено', 'Закрыта'];
const DONE = ['Выполнена', 'Закрыта', 'Внедрено'];
const FINAL = [...DONE, 'Отклонена'];
const IN_WORK = ['Одобрено', 'Назначен исполнитель', 'Запланировано', 'Принята в работу', 'На этапе внедрения', 'На проверке', 'Возвращена на доработку'];

const STATUS_CLASS = {
  'Новая': 'st-new', 'На рассмотрении': 'st-review', 'Назначен исполнитель': 'st-assigned', 'Одобрено': 'st-assigned', 'Запланировано': 'st-assigned',
  'Принята в работу': 'st-work', 'На этапе внедрения': 'st-work', 'На проверке': 'st-check', 'Выполнена': 'st-done', 'Внедрено': 'st-done',
  'Закрыта': 'st-closed', 'Возвращена на доработку': 'st-returned', 'Отклонена': 'st-rejected',
};
const PRIORITY_CLASS = { 'Низкий': 'text-muted', 'Средний': 'text-brand', 'Высокий': 'text-orange-700', 'Критический': 'text-pink' };
const RATING_TEXT = { 1: 'Крайне неудовлетворительно', 2: 'Неудовлетворительно', 3: 'Удовлетворительно', 4: 'Хорошо', 5: 'Отлично' };

const PHOTO_PRESETS = [
  { key: 'scanner', label: 'Сканер ТСД', file: 'IMG_2041.jpg', from: '#0B2D52', to: '#4A6B8F', Icon: Smartphone },
  { key: 'dock', label: 'Доклевеллер', file: 'IMG_2057.jpg', from: '#5B1E08', to: '#E8722C', Icon: Truck },
  { key: 'rack', label: 'Стеллаж', file: 'IMG_2063.jpg', from: '#05203C', to: '#2F7FE8', Icon: Package },
  { key: 'floor', label: 'Разметка пола', file: 'IMG_2088.jpg', from: '#0A4D4A', to: '#1FB89A', Icon: ArrowRight },
  { key: 'hazard', label: 'Опасная зона', file: 'IMG_2093.jpg', from: '#6B3A00', to: '#F2B233', Icon: AlertTriangle },
  { key: 'screen', label: 'Экран WMS', file: 'IMG_2101.jpg', from: '#1F2160', to: '#6C74F0', Icon: Monitor },
  { key: 'route', label: 'Маршрут', file: 'IMG_2115.jpg', from: '#0B2D52', to: '#7FB2F0', Icon: Truck },
  { key: 'fixed', label: 'После работ', file: 'IMG_2120.jpg', from: '#003D2A', to: '#1E9E6C', Icon: CheckCircle2 },
];
const CAT_PRESET = { 'Складское оборудование': 'rack', 'Зона погрузки-разгрузки': 'dock', 'WMS и IT-системы': 'screen', 'Транспорт и маршруты': 'route', 'Безопасность': 'hazard', 'Организация процессов': 'floor' };
const presetPhoto = (key) => ({ kind: 'preset', key });

/* ---------- утилиты ---------- */
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (ms) => { if (!ms) return '—'; const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtTime = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDay = (ms) => { const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`; };
const WEEKDAY = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const MONTH = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const fmtLong = (ms) => { const d = new Date(ms); const w = WEEKDAY[d.getDay()]; return `${w[0].toUpperCase()}${w.slice(1)}, ${d.getDate()} ${MONTH[d.getMonth()]}`; };
const fmtDur = (ms) => {
  if (ms == null || isNaN(ms)) return 'нет данных';
  const m = Math.max(0, Math.round(ms / MIN));
  if (m < 60) return `${m} мин`;
  const h = Math.floor(m / 60); const r = m % 60;
  if (h < 24) return r ? `${h} ч ${r} мин` : `${h} ч`;
  const d = Math.floor(h / 24); const rh = h % 24;
  return rh ? `${d} д ${rh} ч` : `${d} д`;
};
const ago = (ms, now) => { const m = Math.round((now - ms) / MIN); if (m < 1) return 'только что'; if (m < 60) return `${m} мин назад`; const h = Math.round(m / 60); if (h < 24) return `${h} ч назад`; return `${Math.round(h / 24)} д назад`; };
const toLocalInput = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const isOverdue = (t, now) => !!t.deadline && !FINAL.includes(t.status) && t.deadline < now;
const dueSoon = (t, now) => !!t.deadline && !FINAL.includes(t.status) && t.deadline >= now && t.deadline - now < 24 * H;
const pctNum = (a, b) => (b ? (a / b) * 100 : null);
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1).replace('.', ',')} %` : 'нет данных');
const rid = () => Math.random().toString(36).slice(2, 10);
const cx = (...a) => a.filter(Boolean).join(' ');
const byNew = (a, b) => b.createdAt - a.createdAt;

/* =========================================================================
   Демо-данные
   ========================================================================= */
function seed(now) {
  const at = (h) => now + h * H;
  const ev = (h, role, actor, action) => ({ t: at(h), role, actor, action });
  const A = 'Сулейман Я.', AZ = 'Асанали Б.', MD = 'Мадина Ж.', RU = 'Амир Д.', ER = 'Ержан Б.', DA = 'Дана С.';
  const U = 'Пользователь', AD = 'Администратор', P = 'Персонал';
  const base = { photo: null, solution: '', effect: '', priority: null, assigneeId: null, deadline: null, acceptedAt: null, reportedAt: null, completedAt: null, delayReason: '', before: null, after: null, report: '', rating: null, feedback: '', reopenCount: 0, rejectReason: '', feasibility: '', adminNote: '', effectNote: '', effectHours: 0 };

  const people = [
    { id: 'u1', name: AZ, role: 'user', position: 'Кладовщик, зона приёмки', login: '1001', pin: '1111', active: true },
    { id: 'u2', name: MD, role: 'user', position: 'Логист отдела отгрузки', login: '1002', pin: '2222', active: true },
    { id: 'a1', name: A, role: 'admin', position: 'Начальник хаба', login: '0001', pin: '0000', active: true },
    { id: 's1', name: RU, role: 'staff', position: 'Инженер склада', login: '2001', pin: '3333', active: true },
    { id: 's2', name: ER, role: 'staff', position: 'Техник по оборудованию и сетям', login: '2002', pin: '4444', active: true },
    { id: 's3', name: DA, role: 'staff', position: 'IT-специалист WMS', login: '2003', pin: '5555', active: true },
  ];

  const tickets = [
    { ...base, id: 'PR-001', type: 'problem', title: 'Сбой сканера штрих-кодов в зоне приёмки', category: 'WMS и IT-системы', location: 'Зона приёмки, ворота №1',
      description: 'ТСД на линии приёмки №2 не считывает штрих-коды EAN-13 с паллетных этикеток. Приёмка идёт вручную, у ворот очередь из 3 фур.', solution: 'Проверить прошивку и заменить сканирующий модуль', photo: presetPhoto('scanner'),
      authorId: 'u1', createdAt: at(-0.7), status: 'Новая', history: [ev(-0.7, U, AZ, 'Создана заявка о проблеме')] },
    { ...base, id: 'PR-002', type: 'problem', title: 'Неисправен гидравлический доклевеллер на воротах №3', category: 'Зона погрузки-разгрузки', location: 'Ворота №3 (Рампа №3)',
      description: 'Платформа доклевеллера не поднимается до уровня кузова, гидравлика гудит. Отгрузка на воротах №3 остановлена, машины переводим на рампу №4.', photo: presetPhoto('dock'),
      authorId: 'u1', createdAt: at(-4.5), status: 'Принята в работу', priority: 'Критический', assigneeId: 's1', deadline: at(3), acceptedAt: at(-3.6), before: presetPhoto('dock'),
      history: [ev(-4.5, U, AZ, 'Создана заявка о проблеме'), ev(-4.2, AD, A, 'Взята на рассмотрение'), ev(-4, AD, A, 'Классифицирована: приоритет «Критический». Назначен исполнитель: Амир Д.'), ev(-3.6, P, RU, 'Принята в работу')] },
    { ...base, id: 'PR-003', type: 'problem', title: 'Течь гидравлики у ричтрака в секторе B', category: 'Складское оборудование', location: 'Сектор B, стеллаж 12',
      description: 'Под ричтраком №7 масляное пятно, на полу скользко. Техника выведена из работы, сектор B обслуживается одним погрузчиком.', photo: presetPhoto('hazard'),
      authorId: 'u2', createdAt: at(-26), status: 'На проверке', priority: 'Высокий', assigneeId: 's1', deadline: at(4), acceptedAt: at(-24), reportedAt: at(-1.5),
      before: presetPhoto('hazard'), after: presetPhoto('fixed'), report: 'Заменён шланг высокого давления, долито масло HLP-46, пятно убрано сорбентом. Проведён тестовый подъём 1200 кг — течи нет.',
      history: [ev(-26, U, MD, 'Создана заявка о проблеме'), ev(-25.5, AD, A, 'Классифицирована: приоритет «Высокий». Назначен исполнитель: Амир Д.'), ev(-24, P, RU, 'Принята в работу'), ev(-1.5, P, RU, 'Отчёт с фото «До/После» отправлен на проверку администратору')] },
    { ...base, id: 'PR-004', type: 'problem', title: 'Не работает освещение в зоне кросс-докинга', category: 'Безопасность', location: 'Зона кросс-докинга',
      description: 'Не горят 6 светильников над проездом погрузчиков, ночная смена работает в полутьме.', photo: presetPhoto('hazard'),
      authorId: 'u1', createdAt: at(-30), status: 'Выполнена', priority: 'Высокий', assigneeId: 's2', deadline: at(-4), acceptedAt: at(-28), reportedAt: at(-6), completedAt: at(-5),
      before: presetPhoto('hazard'), after: presetPhoto('fixed'), report: 'Заменены 6 светильников LED 150 Вт, проверена линия питания и автомат щита ЩО-3.',
      history: [ev(-30, U, AZ, 'Создана заявка о проблеме'), ev(-29, AD, A, 'Классифицирована: приоритет «Высокий». Назначен исполнитель: Ержан Б.'), ev(-28, P, ER, 'Принята в работу'), ev(-6, P, ER, 'Отчёт с фото «До/После» отправлен на проверку администратору'), ev(-5, AD, A, 'Выполнение подтверждено, результат направлен пользователю')] },
    { ...base, id: 'PR-005', type: 'problem', title: 'Зависает печать транспортных накладных в WMS', category: 'WMS и IT-системы', location: 'Зона отгрузки, пост логиста',
      description: 'При печати пакета ТТН больше 20 штук модуль печати WMS зависает на 5–7 минут. Водители ждут документы.', photo: presetPhoto('screen'),
      authorId: 'u2', createdAt: at(-50), status: 'Назначен исполнитель', priority: 'Высокий', assigneeId: 's3', deadline: at(-6),
      history: [ev(-50, U, MD, 'Создана заявка о проблеме'), ev(-49, AD, A, 'Взята на рассмотрение'), ev(-48, AD, A, 'Классифицирована: приоритет «Высокий». Назначен исполнитель: Дана С.')] },
    { ...base, id: 'PR-006', type: 'problem', title: 'Повреждено ограждение стеллажа в секторе C', category: 'Безопасность', location: 'Сектор C, ряд 4',
      description: 'Погрузчик задел защитный отбойник, стойка стеллажа деформирована. Ряд закрыт лентой.', photo: presetPhoto('rack'),
      authorId: 'u1', createdAt: at(-120), status: 'Закрыта', priority: 'Критический', assigneeId: 's1', deadline: at(-96), acceptedAt: at(-117), reportedAt: at(-100), completedAt: at(-99),
      before: presetPhoto('rack'), after: presetPhoto('fixed'), report: 'Стойка заменена, установлен новый отбойник, проведена проверка нагрузки.', rating: 5, feedback: 'Быстро и аккуратно, погрузчики снова ездят без объезда.',
      history: [ev(-120, U, AZ, 'Создана заявка о проблеме'), ev(-118, AD, A, 'Назначен исполнитель: Амир Д.'), ev(-117, P, RU, 'Принята в работу'), ev(-100, P, RU, 'Отчёт отправлен на проверку'), ev(-99, AD, A, 'Выполнение подтверждено'), ev(-90, U, AZ, 'Результат подтверждён, оценка 5/5. Заявка закрыта')] },
    { ...base, id: 'PR-007', type: 'problem', title: 'Неоптимальный маршрут доставки в Наурызбайский район', category: 'Транспорт и маршруты', location: 'Маршрут №14',
      description: 'Машины маршрута №14 возвращаются через центр города: лишние 20+ км и опоздания в окна доставки.', photo: presetPhoto('route'),
      authorId: 'u2', createdAt: at(-170), status: 'Закрыта', priority: 'Средний', assigneeId: 's2', deadline: at(-110), acceptedAt: at(-165), reportedAt: at(-120), completedAt: at(-119), reopenCount: 1,
      report: 'Маршрут перестроен через ВОАД, добавлена точка дозаправки.', after: presetPhoto('route'), rating: 4, feedback: 'Со второго раза маршрут стал короче на 14 км, но окна доставки всё ещё узкие.',
      history: [ev(-170, U, MD, 'Создана заявка о проблеме'), ev(-168, AD, A, 'Назначен исполнитель: Ержан Б.'), ev(-165, P, ER, 'Принята в работу'), ev(-150, P, ER, 'Отчёт отправлен на проверку'), ev(-149, AD, A, 'Выполнение подтверждено'), ev(-140, U, MD, 'Возвращена на доработку: «Маршрут всё ещё через центр»'), ev(-139, P, ER, 'Принята в работу повторно'), ev(-120, P, ER, 'Отчёт отправлен на проверку'), ev(-119, AD, A, 'Выполнение подтверждено'), ev(-110, U, MD, 'Результат подтверждён, оценка 4/5. Заявка закрыта')] },
    { ...base, id: 'KZ-001', type: 'kaizen', title: 'Цветовая напольная разметка и QR-навигация в зоне комплектации', category: 'Организация процессов', location: 'Зона комплектации, сектора A–C',
      description: 'Комплектовщики тратят до 25% смены на поиск ячеек: адресация на стеллажах выцвела, новые сотрудники путают ряды.',
      solution: 'Нанести цветовую напольную разметку по зонам (A — синий, B — зелёный, C — жёлтый) и разместить QR-коды на торцах стеллажей с переходом к карте ячеек в WMS.',
      effect: 'Сокращение времени комплектации заказов на 18%, снижение ошибок отбора на 30%, адаптация новичков за 4 смены вместо 10.', photo: presetPhoto('floor'),
      authorId: 'u1', createdAt: at(-20), status: 'На рассмотрении',
      history: [ev(-20, U, AZ, 'Подана Kaizen-инициатива'), ev(-18, AD, A, 'Взята на рассмотрение: оценка целесообразности')] },
    { ...base, id: 'KZ-002', type: 'kaizen', title: 'Перенос зоны упаковки ближе к рампам отгрузки', category: 'Организация процессов', location: 'Зона упаковки → Рампа №2',
      description: 'Упакованные паллеты везут через весь склад: 2,1 км лишнего пробега погрузчика за смену.', solution: 'Перенести 3 стола упаковки к рампе №2, освободившееся место отдать под буфер приёмки.',
      effect: 'Минус 12 минут на отгрузку одной машины, снижение пробега погрузчиков на 2,1 км в смену.', photo: presetPhoto('rack'),
      authorId: 'u2', createdAt: at(-140), status: 'На этапе внедрения', priority: 'Средний', assigneeId: 's1', deadline: at(72), acceptedAt: at(-100), feasibility: 'Высокая',
      history: [ev(-140, U, MD, 'Подана Kaizen-инициатива'), ev(-131, AD, A, 'Одобрено. Целесообразность: высокая'), ev(-130, AD, A, 'Запланировано. Исполнитель: Амир Д.'), ev(-100, P, RU, 'Принята в работу: этап внедрения')] },
    { ...base, id: 'KZ-003', type: 'kaizen', title: 'Электронный чек-лист приёмки ТС на планшете', category: 'WMS и IT-системы', location: 'Зона приёмки',
      description: 'Бумажные акты приёмки теряются, фото пломб не сохраняются, спорные случаи с перевозчиками решаются неделями.', solution: 'Чек-лист в планшете с обязательной фотофиксацией пломб и выгрузкой в WMS.',
      effect: 'Отказ от бумажных актов, минус 7 минут на приёмку одной машины, доказательная база по претензиям.', photo: presetPhoto('screen'),
      authorId: 'u1', createdAt: at(-300), status: 'Закрыта', priority: 'Средний', assigneeId: 's3', deadline: at(-190), acceptedAt: at(-280), reportedAt: at(-200), completedAt: at(-198), feasibility: 'Высокая',
      before: presetPhoto('scanner'), after: presetPhoto('screen'), report: 'Чек-лист запущен на 4 планшетах, обучены 12 кладовщиков.', rating: 5, feedback: 'Приёмка стала заметно быстрее, спорных актов больше нет.',
      effectNote: 'Приёмка одной машины быстрее на 7 минут при ~300 машинах в месяц', effectHours: 35,
      history: [ev(-300, U, AZ, 'Подана Kaizen-инициатива'), ev(-291, AD, A, 'Одобрено'), ev(-290, AD, A, 'Запланировано. Исполнитель: Дана С.'), ev(-280, P, DA, 'Принята в работу: этап внедрения'), ev(-200, P, DA, 'Отчёт о внедрении отправлен на проверку'), ev(-198, AD, A, 'Внедрение подтверждено. Эффект: 35 ч/мес'), ev(-190, U, AZ, 'Результат подтверждён, оценка 5/5. Улучшение закреплено в стандарте приёмки')] },
    { ...base, id: 'KZ-004', type: 'kaizen', title: 'Закупка роботов-тележек AMR для перемещения паллет', category: 'Складское оборудование', location: 'Весь склад',
      description: 'Не хватает водителей погрузчиков в ночную смену.', solution: 'Купить 6 автономных мобильных роботов для внутренних перемещений.',
      effect: 'Снижение потребности в водителях погрузчиков на 3 ставки.', photo: null,
      authorId: 'u2', createdAt: at(-80), status: 'Отклонена', feasibility: 'Низкая',
      rejectReason: 'Затраты около 48 млн ₸ превышают годовой бюджет на улучшения. Вернёмся к вопросу в бюджете 2027 года после пилота на одной линии.',
      history: [ev(-80, U, MD, 'Подана Kaizen-инициатива'), ev(-78, AD, A, 'Взята на рассмотрение'), ev(-70, AD, A, 'Отклонена. Причина: затраты превышают годовой бюджет на улучшения')] },
  ];

  const n = (to, text, ticketId, h, read) => ({ id: rid(), to, text, ticketId, t: at(h), read });
  const notifs = [
    n('a1', 'Новая заявка PR-001 от Асанали Б.: «Сбой сканера штрих-кодов в зоне приёмки»', 'PR-001', -0.7, false),
    n('a1', 'Амир Д. отправил отчёт по PR-003 на проверку', 'PR-003', -1.5, false),
    n('a1', 'Просрочена заявка PR-005: исполнитель Дана С. не принял задачу', 'PR-005', -6, false),
    n('a1', 'Новая Kaizen-инициатива KZ-001 от Асанали Б.', 'KZ-001', -20, true),
    n('u1', 'PR-004 выполнена. Подтвердите результат и поставьте оценку', 'PR-004', -5, false),
    n('u1', 'PR-002 принята в работу. Исполнитель: Амир Д.', 'PR-002', -3.6, false),
    n('u1', 'KZ-001 взята на рассмотрение', 'KZ-001', -18, true),
    n('s1', 'Вам назначена заявка PR-002 (Критический), срок до ' + fmtDate(at(3)), 'PR-002', -4, true),
    n('s1', 'KZ-002 запланирована: вы назначены исполнителем внедрения', 'KZ-002', -130, true),
    n('s3', 'Вам назначена заявка PR-005, срок истёк', 'PR-005', -6, false),
  ];
  return { v: 3, people, tickets, notifs };
}

function loadDb() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d && d.v === 3 && Array.isArray(d.tickets) && Array.isArray(d.people)) return d;
  } catch (e) { /* хранилище недоступно — работаем в памяти */ }
  return null;
}

/* =========================================================================
   KPI (раздел 14 методички)
   ========================================================================= */
function computeKpi(tickets, now) {
  const total = tickets.length;
  const problems = tickets.filter((t) => t.type === 'problem');
  const kaizen = tickets.filter((t) => t.type === 'kaizen');
  const done = tickets.filter((t) => DONE.includes(t.status)).length;
  const overdue = tickets.filter((t) => isOverdue(t, now)).length;
  const inWorkOnTime = tickets.filter((t) => IN_WORK.includes(t.status) && !isOverdue(t, now)).length;
  const kzImpl = kaizen.filter((t) => ['Внедрено', 'Закрыта'].includes(t.status)).length;
  const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const react = avg(tickets.filter((t) => t.acceptedAt).map((t) => t.acceptedAt - t.createdAt));
  const exec = avg(tickets.filter((t) => t.acceptedAt && t.reportedAt).map((t) => t.reportedAt - t.acceptedAt));
  const everDone = tickets.filter((t) => t.completedAt).length;
  const reopened = tickets.filter((t) => t.reopenCount > 0).length;
  const rated = tickets.filter((t) => t.rating);
  const sat = rated.length ? rated.reduce((s, t) => s + t.rating, 0) / rated.length : null;
  const effectHours = kaizen.filter((t) => ['Внедрено', 'Закрыта'].includes(t.status)).reduce((s, t) => s + (Number(t.effectHours) || 0), 0);
  return {
    total, problems: problems.length, kaizenCount: kaizen.length, done, overdue, inWorkOnTime, kzImpl,
    pending: tickets.filter((t) => ['Новая', 'На рассмотрении'].includes(t.status)).length,
    onCheck: tickets.filter((t) => t.status === 'На проверке').length,
    rejected: tickets.filter((t) => t.status === 'Отклонена').length,
    donePct: pct(done, total), overduePct: pct(overdue, total), inWorkPct: pct(inWorkOnTime, total), kzPct: pct(kzImpl, kaizen.length),
    react, exec, repeatPct: pct(reopened, everDone), reopened, everDone, sat, ratedCount: rated.length, effectHours,
  };
}
const satText = (k) => (k.sat ? `${k.sat.toFixed(1).replace('.', ',')} / 5,0` : 'нет данных');

function managerInsights(tickets, people, now) {
  const k = computeKpi(tickets, now);
  const out = [];
  const od = tickets.filter((t) => isOverdue(t, now));
  if (od.length) out.push({ tone: 'pink', text: `Просрочено ${od.length} (${od.map((t) => t.id).join(', ')}). Уточните причину задержки у исполнителя и при необходимости переназначьте задачу.` });
  const staff = people.filter((p) => p.role === 'staff' && p.active).map((p) => ({ p, n: tickets.filter((t) => t.assigneeId === p.id && !FINAL.includes(t.status)).length })).sort((a, b) => b.n - a.n);
  if (staff.length > 1 && staff[0].n > staff[staff.length - 1].n) out.push({ tone: 'navy', text: `Наибольшая загрузка — ${staff[0].p.name} (${staff[0].n} активн.). Новые задачи лучше направлять: ${staff[staff.length - 1].p.name} (${staff[staff.length - 1].n}).` });
  const cats = KAIZEN_CATS.map((c) => ({ c, n: tickets.filter((t) => t.type === 'problem' && t.category === c).length })).sort((a, b) => b.n - a.n);
  if (cats[0] && cats[0].n > 1) out.push({ tone: 'brand', text: `Больше всего проблем в категории «${cats[0].c}» (${cats[0].n}). Это кандидат на анализ причин по циклу PDCA (этап Plan).` });
  if (k.pending) out.push({ tone: 'brand', text: `${k.pending} обращ. ждут рассмотрения. Цель — реакция быстрее 1 часа (сейчас в среднем ${fmtDur(k.react)}).` });
  if (k.reopened) out.push({ tone: 'navy', text: `Повторные обращения: ${k.repeatPct}. Закрепляйте успешные решения в стандартах (этап Act), чтобы проблема не возвращалась.` });
  if (k.sat != null) out.push({ tone: 'ok', text: `Удовлетворённость ${satText(k)} по ${k.ratedCount} оценкам. Внедрённые Kaizen-улучшения экономят ${k.effectHours} ч в месяц.` });
  return out;
}

/* =========================================================================
   Базовые элементы интерфейса
   ========================================================================= */
function Logo({ size = 'lg', dark }) {
  const s = size === 'lg' ? 34 : 26;
  return (
    <div className="flex items-center gap-2.5">
      <svg width={s} height={s} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#0062E3" />
        <polyline points="5,17 10,17 13,9 18,24 21,15 27,15" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={cx('font-extrabold tracking-tight', size === 'lg' ? 'text-3xl' : 'text-xl', dark ? 'text-ink' : 'text-white')}>FlowPulse</span>
    </div>
  );
}

function StatusBadge({ status, small }) {
  return <span className={cx('st', small ? 'fs-13 px-2 py-0.5' : 'text-sm px-2.5 py-1', STATUS_CLASS[status] || 'st-closed')}>{status}</span>;
}
function TypeTag({ type }) {
  return type === 'kaizen'
    ? <span className="inline-flex items-center gap-1 fs-13 font-semibold text-brand"><Lightbulb size={13} />Kaizen</span>
    : <span className="inline-flex items-center gap-1 fs-13 font-semibold text-muted"><AlertTriangle size={13} />Проблема</span>;
}
function Btn({ children, onClick, variant = 'brand', disabled, className, type = 'button', size = 'md', full }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={cx('inline-flex items-center justify-center gap-2 font-bold transition', size === 'sm' ? 'h-9 rounded-lg px-3 text-sm' : 'h-12 rounded-xl px-5 text-base', `btn-${variant}`, full && 'w-full', className)}>
      {children}
    </button>
  );
}
function Field({ label, required, children, hint, light }) {
  return (
    <label className="block">
      <span className={cx('mb-1.5 block text-sm font-bold', light ? 'text-white' : 'text-ink')}>{label}{required && <span className="text-pink"> *</span>}</span>
      {children}
      {hint && <span className={cx('mt-1 block fs-13', light ? 'text-soft' : 'text-muted')}>{hint}</span>}
    </label>
  );
}
function TextTabs({ tabs, value, onChange, onNavy }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      {tabs.map((t) => (
        <button key={t.k} type="button" onClick={() => onChange(t.k)}
          className={cx('text-lg font-bold transition', value === t.k ? (onNavy ? 'text-white' : 'text-ink') : (onNavy ? 'text-soft hover:text-white' : 'text-muted hover:text-ink'))}>
          {t.l}{t.n != null && <span className="ml-1 text-sm font-semibold opacity-70">{t.n}</span>}
        </button>
      ))}
    </div>
  );
}
function Chips({ items, value, onChange }) {
  return (
    <div className="flex gap-2.5">
      {items.map((x) => (
        <button key={x.label} type="button" onClick={() => onChange(x.label)}
          className={cx('shrink-0 rounded-xl border px-4 py-2 fs-15 transition', value === x.label ? 'bg-navy border-transparent font-semibold text-white' : 'border-line bg-white text-ink hover:border-gray-500')}>
          {x.label}<span className="ml-1.5 opacity-60">{x.count}</span>
        </button>
      ))}
    </div>
  );
}
function Card({ children, className, pad = true }) {
  return <div className={cx('rounded-2xl bg-white shadow-card', pad && 'p-5', className)}>{children}</div>;
}
function SectionTitle({ children, right, className }) {
  return <div className={cx('mb-3 flex items-end justify-between gap-3', className)}><h3 className="fs-22 font-bold text-ink">{children}</h3>{right}</div>;
}
function Empty({ text }) {
  return <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-center fs-15 text-muted">{text}</div>;
}
function Avatar({ person, size = 44 }) {
  const initials = person ? person.name.split(' ').map((s) => s[0]).join('').slice(0, 2) : '?';
  return <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-bold', person ? 'bg-navy text-white' : 'bg-hair text-muted')} style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials}</span>;
}
function BellBtn({ count, onClick, onNavy = true }) {
  return (
    <button type="button" onClick={onClick} aria-label="Уведомления" className={cx('relative flex h-10 w-10 items-center justify-center rounded-full transition', onNavy ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-white')}>
      <Bell size={22} />
      {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-600 px-1 text-xs font-bold text-white">{count}</span>}
    </button>
  );
}
function SearchBox({ value, onChange, placeholder = 'Поиск по номеру, названию, месту', onNavy }) {
  return (
    <div className="relative">
      <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input className={cx('fp-input pl-10', onNavy && 'on-navy')} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
function Stars({ value, onChange, size = 30 }) {
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange && onChange(i)} aria-label={`${i} из 5`} className={onChange ? 'cursor-pointer' : 'cursor-default'}>
          <Star size={size} className={i <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
        </button>
      ))}
    </div>
  );
}

function PhotoView({ photo, className, caption }) {
  if (!photo) return null;
  if (photo.kind === 'file') {
    return (
      <figure className={cx('relative m-0 overflow-hidden bg-hair', className)}>
        <img src={photo.src} alt={photo.name} className="h-full w-full object-cover" />
        {caption && <figcaption className="absolute left-2 top-2 rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-white">{caption}</figcaption>}
      </figure>
    );
  }
  const p = PHOTO_PRESETS.find((x) => x.key === photo.key) || PHOTO_PRESETS[0];
  const I = p.Icon;
  return (
    <figure className={cx('relative m-0 overflow-hidden', className)} style={{ background: `linear-gradient(160deg, ${p.from} 0%, ${p.to} 100%)` }}>
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-black/20" />
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,.5) 0 2px, transparent 2px 22px)' }} />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white"><I size={30} strokeWidth={1.8} /><span className="mt-1.5 text-xs font-bold">{p.label}</span></div>
      <span className="absolute bottom-1.5 right-2 text-xs text-white/70">{p.file}</span>
      {caption && <figcaption className="absolute left-2 top-2 rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-white">{caption}</figcaption>}
    </figure>
  );
}

function PhotoPicker({ value, onChange, label = 'Фото' }) {
  const [open, setOpen] = useState(false);
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const k = Math.min(1, 560 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        onChange({ kind: 'file', src: c.toDataURL('image/jpeg', 0.68), name: f.name });
        setOpen(false);
      };
      img.onerror = () => onChange(null);
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  return (
    <div>
      {value ? (
        <div className="flex flex-wrap items-center gap-3">
          <PhotoView photo={value} className="h-20 w-32 rounded-xl" />
          <div className="flex flex-col gap-1">
            <span className="max-w-xs truncate fs-13 text-muted">{value.kind === 'file' ? value.name : 'Фото прикреплено'}</span>
            <div className="flex gap-3">
              <button type="button" className="text-sm font-bold text-brand" onClick={() => setOpen(true)}>Заменить</button>
              <button type="button" className="text-sm font-bold text-pink" onClick={() => onChange(null)}>Удалить</button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-white px-3 py-2 text-sm font-bold text-ink hover:border-gray-500">
          <Camera size={18} className="shrink-0 text-brand" />{label}: снимок или файл
        </button>
      )}
      {open && (
        <div className="mt-2 rounded-xl border border-hair bg-white p-3">
          <div className="mb-2 fs-13 font-bold text-muted">Демо-снимки с камеры телефона</div>
          <div className="grid grid-cols-4 gap-1.5">
            {PHOTO_PRESETS.map((p) => (
              <button key={p.key} type="button" aria-label={p.label} onClick={() => { onChange(presetPhoto(p.key)); setOpen(false); }} className="overflow-hidden rounded-lg ring-blue-600 hover:ring-2">
                <PhotoView photo={presetPhoto(p.key)} className="h-14 w-full" />
              </button>
            ))}
          </div>
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-page py-2.5 text-sm font-bold text-ink hover:bg-hair">
            <FileText size={16} />Загрузить файл с компьютера
            <input type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
        </div>
      )}
    </div>
  );
}

/* ---------- карточка заявки (как карточка направления: фото слева, цифра справа) ---------- */
function TicketCard({ t, people, now, onOpen, show = 'assignee' }) {
  const asg = people.find((p) => p.id === t.assigneeId);
  const author = people.find((p) => p.id === t.authorId);
  const od = isOverdue(t, now);
  const active = !FINAL.includes(t.status);
  let label = 'Создана'; let value = fmtDay(t.createdAt);
  if (t.rating) { label = 'Оценка'; value = `${t.rating},0 ★`; }
  else if (t.deadline && active) { label = `Срок · ${fmtDay(t.deadline)}`; value = fmtTime(t.deadline); }
  const photo = t.photo || presetPhoto(CAT_PRESET[t.category] || 'rack');
  return (
    <button type="button" onClick={() => onOpen(t.id)} className="flex w-full overflow-hidden rounded-2xl bg-white text-left shadow-card transition hover:shadow-lg">
      <div className="relative w-28 shrink-0"><PhotoView photo={photo} className="absolute inset-0 h-full w-full" /></div>
      <div className="min-w-0 flex-1 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2"><span className="fs-13 font-bold text-muted">{t.id}</span><TypeTag type={t.type} /></div>
        <div className="mt-1 line-clamp-2 fs-17 font-bold text-ink">{t.title}</div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <span className="truncate fs-15 text-muted">{label}</span>
          <span className="shrink-0 fs-22 font-bold text-ink">{value}</span>
        </div>
        <div className="mt-1.5 truncate fs-13 text-muted">{show === 'author' ? (author ? author.name : '—') : (asg ? asg.name : 'Исполнитель не назначен')} · {t.location || t.category}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge status={t.status} small />
          {od && <span className="fs-13 font-bold text-pink">Просрочено на {fmtDur(now - t.deadline)}</span>}
          {!od && dueSoon(t, now) && <span className="fs-13 font-semibold text-orange-700">Осталось {fmtDur(t.deadline - now)}</span>}
        </div>
      </div>
    </button>
  );
}

/* =========================================================================
   Карточка заявки (экран деталей, по образцу экрана маршрута)
   ========================================================================= */
function Stepper({ t }) {
  const flow = t.type === 'kaizen' ? KAIZEN_FLOW : PROBLEM_FLOW;
  if (t.status === 'Отклонена') return null;
  const returned = t.status === 'Возвращена на доработку';
  const idx = returned ? flow.indexOf(t.type === 'kaizen' ? 'На этапе внедрения' : 'Принята в работу') : flow.indexOf(t.status);
  return (
    <div className="mt-4">
      <div className="flex gap-1">{flow.map((s, i) => <div key={s} title={s} className={cx('h-1.5 flex-1 rounded-full', i <= idx ? (returned && i === idx ? 'bg-pink-600' : 'bg-brand') : 'bg-hair')} />)}</div>
      <div className="mt-1.5 fs-13 text-muted">Этап {idx + 1} из {flow.length}{returned ? ' · возвращена на доработку' : ''} · далее: {flow[idx + 1] || 'цикл завершён'}</div>
    </div>
  );
}

function TicketDetail({ t, me, people, now, actions }) {
  const author = people.find((p) => p.id === t.authorId);
  const asg = people.find((p) => p.id === t.assigneeId);
  const od = isOverdue(t, now);
  const hist = t.history;
  return (
    <div>
      <div className="fs-13 font-bold text-muted">{t.id} · {t.type === 'kaizen' ? 'Kaizen-инициатива' : 'Организационная проблема'}</div>
      <h1 className="mt-1 fs-28 font-bold text-ink">{t.title}</h1>
      <p className="mt-1.5 text-base text-ink">{t.location ? `из «${t.location}»` : t.category} · {author ? author.name : '—'}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-ink px-3 py-1.5 text-base font-bold text-white">{t.status}</span>
        <span className="rounded-md bg-white px-3 py-1.5 fs-15 font-semibold text-ink">{fmtLong(t.createdAt)}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-ink">
        <span className="inline-flex items-center gap-2"><Clock size={20} />{FINAL.includes(t.status) ? `цикл ${fmtDur((t.completedAt || hist[hist.length - 1].t) - t.createdAt)}` : `в системе ${fmtDur(now - t.createdAt)}`}</span>
        <span className="inline-flex items-center gap-2"><ArrowRight size={20} /><span className={cx('font-semibold', PRIORITY_CLASS[t.priority])}>{t.priority ? `Приоритет: ${t.priority.toLowerCase()}` : 'Приоритет не задан'}</span></span>
        <span className="inline-flex items-center gap-2"><Package size={20} />{t.category}</span>
      </div>
      <Stepper t={t} />

      {/* Исполнитель + история операций — как карточка рейса с таймлайном */}
      <Card pad={false} className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <div className="fs-17 font-bold text-ink">{asg ? asg.name : 'Исполнитель не назначен'}</div>
            <div className="fs-15 text-muted">{asg ? asg.position : 'Назначает администратор'}{t.deadline ? ` · срок до ${fmtDate(t.deadline)}` : ''}</div>
          </div>
          <Avatar person={asg} size={46} />
        </div>
        <div className="border-t border-hair px-5 pb-2 pt-1">
          <div className="flex items-center gap-1.5 pt-3 fs-13 font-bold text-muted"><History size={14} />История операций · {hist.length}</div>
          <ol className="m-0 list-none p-0">
            {hist.map((h, i) => (
              <li key={i} className="flex gap-4">
                <div className="flex w-3 shrink-0 flex-col items-center">
                  <span className={cx('mt-4 h-2.5 w-2.5 shrink-0 rounded-full', i === hist.length - 1 ? 'bg-brand' : 'bg-ink')} />
                  {i < hist.length - 1 && <span className="w-px flex-1 bg-ink" />}
                </div>
                <div className={cx('min-w-0 flex-1 py-3', i < hist.length - 1 && 'border-b border-hair')}>
                  <div className="flex flex-wrap items-baseline gap-x-2"><span className="text-base font-bold text-ink">{fmtTime(h.t)}</span><span className="fs-13 text-muted">{fmtDay(h.t)} · {h.role}, {h.actor}</span></div>
                  <div className="fs-15 text-ink">{h.action}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Card>
      {od && <p className="mt-3 pl-7 text-base font-semibold text-pink">Срок истёк {ago(t.deadline, now)}{t.delayReason ? ` · причина: ${t.delayReason}` : ''}</p>}
      {!od && t.delayReason && !FINAL.includes(t.status) && <p className="mt-3 pl-7 text-base font-semibold text-orange-700">Задержка: {t.delayReason}</p>}

      <div className="mt-5 space-y-3">
        <Card>
          <h3 className="mb-1.5 fs-17 font-bold">{t.type === 'kaizen' ? 'Текущая потеря / проблема' : 'Описание'}</h3>
          <p className="fs-15 text-ink">{t.description}</p>
          {t.photo && <PhotoView photo={t.photo} caption="Фото заявителя" className="mt-3 h-44 w-full rounded-xl" />}
        </Card>
        {(t.type === 'kaizen' || t.solution) && (
          <Card>
            <h3 className="mb-1.5 fs-17 font-bold">{t.type === 'kaizen' ? 'Предлагаемый способ решения' : 'Предложенный способ решения'}</h3>
            <p className="fs-15 text-ink">{t.solution || '—'}</p>
            {t.type === 'kaizen' && (
              <div className="mt-3 rounded-xl bg-brand-soft p-3">
                <div className="fs-13 font-bold text-brand">Ожидаемый эффект</div>
                <p className="fs-15 font-semibold text-navy">{t.effect}</p>
                {t.feasibility && <div className="mt-1 fs-13 text-muted">Целесообразность по оценке администратора: {t.feasibility.toLowerCase()}</div>}
              </div>
            )}
          </Card>
        )}
        {t.rejectReason && <div className="rounded-2xl border border-pink bg-pink-soft p-5"><h3 className="fs-17 font-bold text-pink">Мотивированная причина отклонения</h3><p className="mt-1 fs-15 text-ink">{t.rejectReason}</p></div>}
        {t.adminNote && t.status === 'Возвращена на доработку' && <div className="rounded-2xl border border-pink bg-pink-soft p-5"><h3 className="fs-17 font-bold text-pink">Замечание при возврате</h3><p className="mt-1 fs-15 text-ink">{t.adminNote}</p></div>}
        {(t.report || t.before || t.after) && (
          <Card>
            <h3 className="mb-1.5 fs-17 font-bold">Отчёт исполнителя</h3>
            {t.report && <p className="fs-15 text-ink">{t.report}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {t.before ? <PhotoView photo={t.before} caption="ДО" className="h-32 rounded-xl" /> : <div className="flex h-32 items-center justify-center rounded-xl bg-page fs-13 text-muted">Нет фото «До»</div>}
              {t.after ? <PhotoView photo={t.after} caption="ПОСЛЕ" className="h-32 rounded-xl" /> : <div className="flex h-32 items-center justify-center rounded-xl bg-page fs-13 text-muted">Нет фото «После»</div>}
            </div>
            {t.reportedAt && <div className="mt-2 fs-13 text-muted">Отправлен {fmtDate(t.reportedAt)}{asg ? ` · ${asg.name}` : ''}</div>}
          </Card>
        )}
        {t.effectNote && (
          <Card><h3 className="mb-1 fs-17 font-bold">Подтверждённый эффект</h3><p className="fs-15 text-ink">{t.effectNote}</p>{t.effectHours > 0 && <div className="mt-2 fs-28 font-bold text-brand">{t.effectHours} ч / мес</div>}</Card>
        )}
        {t.rating && (
          <Card>
            <h3 className="mb-2 fs-17 font-bold">Оценка пользователя</h3>
            <div className="flex flex-wrap items-center gap-3"><Stars value={t.rating} size={20} /><span className="fs-15 font-bold">{t.rating}/5 · {RATING_TEXT[t.rating]}</span></div>
            {t.feedback && <p className="mt-2 fs-15 text-ink">«{t.feedback}»</p>}
          </Card>
        )}
        <ActionPanel key={t.id + t.status} t={t} me={me} people={people} actions={actions} />
      </div>
    </div>
  );
}

const ActionBox = ({ title, children, sub }) => (
  <div className="rounded-2xl border-2 border-brand bg-white p-5">
    <div className="flex items-center gap-2 fs-17 font-bold text-ink"><Shield size={18} className="text-brand" />{title}</div>
    {sub && <p className="mt-1 fs-15 text-muted">{sub}</p>}
    <div className="mt-4">{children}</div>
  </div>
);

function ActionPanel({ t, me, people, actions }) {
  const role = me.role;
  const staff = people.filter((p) => p.role === 'staff' && p.active);
  const isK = t.type === 'kaizen';
  const [category, setCategory] = useState(t.category);
  const [priority, setPriority] = useState(t.priority || 'Средний');
  const [assigneeId, setAssigneeId] = useState(t.assigneeId || (staff[0] ? staff[0].id : ''));
  const [deadline, setDeadline] = useState(toLocalInput(t.deadline || Date.now() + 24 * H));
  const [feas, setFeas] = useState(t.feasibility || 'Высокая');
  const [mode, setMode] = useState('');
  const [text, setText] = useState('');
  const [delay, setDelay] = useState('');
  const [before, setBefore] = useState(t.before);
  const [after, setAfter] = useState(t.after);
  const [report, setReport] = useState('');
  const [rating, setRating] = useState(0);
  const [fb, setFb] = useState('');
  const [effNote, setEffNote] = useState(t.effect || '');
  const [effHours, setEffHours] = useState('');

  const deadlineMs = new Date(deadline).getTime();
  const validAssign = !!assigneeId && !!deadline && !isNaN(deadlineMs);
  const payload = () => ({ category, priority, assigneeId, deadline: deadlineMs, feasibility: feas });

  const assignForm = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Категория"><select className="fp-input" value={category} onChange={(e) => setCategory(e.target.value)}>{(isK ? KAIZEN_CATS : PROBLEM_CATS).map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Приоритет"><select className="fp-input" value={priority} onChange={(e) => setPriority(e.target.value)}>{PRIORITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Исполнитель" required><select className="fp-input" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>{staff.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.position}</option>)}</select></Field>
      <Field label="Срок выполнения" required><input type="datetime-local" className="fp-input" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
    </div>
  );
  const reasonForm = (title, placeholder, btnText, onOk, min = 15) => (
    <div>
      <Field label={title} required hint={`Минимум ${min} символов. Текст получит автор обращения.`}>
        <textarea rows={3} className="fp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
      </Field>
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn variant="pink" disabled={text.trim().length < min} onClick={() => onOk(text.trim())}><XCircle size={18} />{btnText}</Btn>
        <Btn variant="line" onClick={() => { setMode(''); setText(''); }}>Отмена</Btn>
      </div>
    </div>
  );

  /* ---------- Администратор ---------- */
  if (role === 'admin') {
    if (t.status === 'Новая') {
      return (
        <ActionBox title="Действия администратора" sub={`Новое обращение. Возьмите его на рассмотрение, чтобы классифицировать и ${isK ? 'оценить целесообразность' : 'назначить исполнителя'}.`}>
          <Btn onClick={() => actions.review(t)}><Search size={18} />Взять на рассмотрение</Btn>
        </ActionBox>
      );
    }
    if (t.status === 'На рассмотрении') {
      if (mode === 'reject') {
        return <ActionBox title={isK ? 'Мотивированный отказ' : 'Отклонение обращения'}>{reasonForm('Причина отказа', isK ? 'Например: требуется 12 млн ₸, бюджет квартала исчерпан; вернёмся во II квартале' : 'Например: дубликат заявки PR-002, работы уже ведутся', 'Подтвердить отклонение', (r) => actions.reject(t, r, isK ? feas : ''))}</ActionBox>;
      }
      return (
        <ActionBox title={isK ? 'Оценка Kaizen-инициативы' : 'Классификация и назначение'} sub={isK ? 'Оцените ожидаемый эффект, ресурсы и риски. Одобрите с назначением исполнителя или откажите с причиной.' : 'Задайте категорию, приоритет, исполнителя и срок.'}>
          {isK && (
            <div className="mb-4">
              <div className="mb-1.5 text-sm font-bold">Целесообразность</div>
              <div className="flex flex-wrap gap-2">{['Высокая', 'Средняя', 'Низкая'].map((f) => <button key={f} type="button" onClick={() => setFeas(f)} className={cx('rounded-xl border px-4 py-2 fs-15', feas === f ? 'bg-navy border-transparent font-bold text-white' : 'border-line bg-white')}>{f}</button>)}</div>
            </div>
          )}
          {assignForm}
          <div className="mt-4 flex flex-wrap gap-2">
            {isK
              ? <Btn variant="ok" disabled={!validAssign} onClick={() => actions.approve(t, payload())}><CheckCircle2 size={18} />Одобрить и назначить</Btn>
              : <Btn disabled={!validAssign} onClick={() => actions.assign(t, payload())}><Wrench size={18} />Назначить исполнителя</Btn>}
            <Btn variant="pink" onClick={() => setMode('reject')}><XCircle size={18} />Отклонить</Btn>
          </div>
        </ActionBox>
      );
    }
    if (t.status === 'На проверке') {
      if (mode === 'return') {
        return (
          <ActionBox title="Возврат на доработку">
            <Field label="Что нужно исправить" required><textarea rows={3} className="fp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Например: нет фото после работ, на полу остались следы масла" /></Field>
            <div className="mt-3 flex flex-wrap gap-2"><Btn variant="pink" disabled={text.trim().length < 5} onClick={() => actions.adminReturn(t, text.trim())}><RotateCcw size={18} />Вернуть исполнителю</Btn><Btn variant="line" onClick={() => setMode('')}>Отмена</Btn></div>
          </ActionBox>
        );
      }
      return (
        <ActionBox title="Проверка отчёта исполнителя" sub={isK ? 'Проверьте результат и фактический эффект внедрения.' : 'Сверьте фото «До/После» и комментарий исполнителя.'}>
          {isK && (
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2"><Field label="Подтверждённый эффект" required><input className="fp-input" value={effNote} onChange={(e) => setEffNote(e.target.value)} /></Field></div>
              <Field label="Экономия, ч/мес"><input type="number" min="0" className="fp-input" value={effHours} onChange={(e) => setEffHours(e.target.value)} placeholder="например, 20" /></Field>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Btn variant="ok" disabled={isK && effNote.trim().length < 5} onClick={() => actions.adminConfirm(t, { effectNote: effNote.trim(), effectHours: Number(effHours) || 0 })}><CheckCircle2 size={18} />Подтвердить {isK ? 'внедрение' : 'выполнение'}</Btn>
            <Btn variant="pink" onClick={() => setMode('return')}><RotateCcw size={18} />Вернуть на доработку</Btn>
          </div>
        </ActionBox>
      );
    }
    if (['Назначен исполнитель', 'Запланировано', 'Возвращена на доработку', 'Принята в работу', 'На этапе внедрения'].includes(t.status)) {
      if (mode !== 'edit') {
        return (
          <ActionBox title="Контроль исполнения" sub={t.status === 'Возвращена на доработку' ? 'Заявка вернулась на доработку. Исполнитель должен принять её повторно, либо назначьте другого.' : 'При необходимости измените исполнителя, приоритет или срок.'}>
            <Btn variant="line" onClick={() => setMode('edit')}><Wrench size={18} />Переназначить / изменить срок</Btn>
          </ActionBox>
        );
      }
      return (
        <ActionBox title="Переназначение и срок">
          {assignForm}
          <div className="mt-4 flex flex-wrap gap-2"><Btn disabled={!validAssign} onClick={() => actions.assign(t, payload())}><CheckCircle2 size={18} />Сохранить</Btn><Btn variant="line" onClick={() => setMode('')}>Отмена</Btn></div>
        </ActionBox>
      );
    }
    return null;
  }

  /* ---------- Персонал ---------- */
  if (role === 'staff') {
    if (t.assigneeId !== me.id) return null;
    if (['Назначен исполнитель', 'Запланировано', 'Возвращена на доработку', 'Одобрено'].includes(t.status)) {
      return (
        <ActionBox title="Задача назначена вам" sub="Подтвердите получение. Автор и администратор получат уведомление.">
          <Btn full onClick={() => actions.accept(t)}><Wrench size={18} />Принять в работу</Btn>
        </ActionBox>
      );
    }
    if (['Принята в работу', 'На этапе внедрения'].includes(t.status)) {
      return (
        <ActionBox title={isK ? 'Внедрение и отчёт' : 'Выполнение и отчёт'}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><div className="mb-1.5 text-sm font-bold">Фото «До»</div><PhotoPicker value={before} onChange={setBefore} label="До" /></div>
              <div><div className="mb-1.5 text-sm font-bold">Фото «После» <span className="text-pink">*</span></div><PhotoPicker value={after} onChange={setAfter} label="После" /></div>
            </div>
            <Field label="Комментарий-отчёт" required><textarea rows={3} className="fp-input" value={report} onChange={(e) => setReport(e.target.value)} placeholder="Что сделано, какие детали заменены, результат проверки" /></Field>
            <Btn full disabled={!after || report.trim().length < 5} onClick={() => actions.submitReport(t, { before, after, report: report.trim() })}><ArrowRight size={18} />На проверку администратору</Btn>
            <div className="border-t border-hair pt-4">
              <Field label="Причина задержки (если не успеваете к сроку)"><input className="fp-input" value={delay} onChange={(e) => setDelay(e.target.value)} placeholder="Ждём запчасть от поставщика до 16:00" /></Field>
              <Btn variant="line" size="sm" className="mt-2" disabled={delay.trim().length < 5} onClick={() => { actions.delay(t, delay.trim()); setDelay(''); }}><Clock size={16} />Сообщить о задержке</Btn>
            </div>
          </div>
        </ActionBox>
      );
    }
    return null;
  }

  /* ---------- Пользователь ---------- */
  if (role === 'user' && t.authorId === me.id) {
    if (['Выполнена', 'Внедрено'].includes(t.status)) {
      if (mode === 'return') {
        return (
          <ActionBox title="Вернуть на доработку">
            <Field label="Почему результат не устраивает" required><textarea rows={3} className="fp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Например: доклевеллер снова опускается под весом погрузчика" /></Field>
            <div className="mt-3 flex flex-wrap gap-2"><Btn variant="pink" disabled={text.trim().length < 5} onClick={() => actions.userReturn(t, text.trim())}><RotateCcw size={18} />Вернуть заявку</Btn><Btn variant="line" onClick={() => setMode('')}>Отмена</Btn></div>
          </ActionBox>
        );
      }
      return (
        <ActionBox title="Подтвердите результат" sub="Оцените качество по шкале от 1 до 5 или верните на доработку.">
          <Stars value={rating} onChange={setRating} />
          {rating > 0 && <div className="mt-1 fs-15 font-bold text-ink">{rating} — {RATING_TEXT[rating]}</div>}
          <textarea rows={2} className="fp-input mt-3" value={fb} onChange={(e) => setFb(e.target.value)} placeholder="Комментарий (по желанию)" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn variant="ok" disabled={!rating} onClick={() => actions.userClose(t, rating, fb.trim())}><CheckCircle2 size={18} />Подтвердить и закрыть</Btn>
            <Btn variant="pink" onClick={() => setMode('return')}><RotateCcw size={18} />Вернуть на доработку</Btn>
          </div>
        </ActionBox>
      );
    }
    if (t.status === 'Закрыта' && t.type === 'problem') {
      if (mode === 'reopen') {
        return (
          <ActionBox title="Повторное открытие заявки">
            <Field label="Что повторилось" required><textarea rows={3} className="fp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Например: сканер снова не читает этикетки" /></Field>
            <div className="mt-3 flex flex-wrap gap-2"><Btn variant="pink" disabled={text.trim().length < 5} onClick={() => actions.reopen(t, text.trim())}><RotateCcw size={18} />Открыть повторно</Btn><Btn variant="line" onClick={() => setMode('')}>Отмена</Btn></div>
          </ActionBox>
        );
      }
      return <div className="pt-1"><Btn variant="line" onClick={() => setMode('reopen')}><RotateCcw size={18} />Проблема повторилась — открыть повторно</Btn></div>;
    }
  }
  return null;
}

/* =========================================================================
   Форма подачи обращения
   ========================================================================= */
function NewTicketForm({ mobile, type, setType, onSubmit, onCancel }) {
  const isK = type === 'kaizen';
  const [f, setF] = useState({ title: '', category: '', location: '', description: '', solution: '', effect: '', photo: null });
  const [tried, setTried] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const req = isK ? ['title', 'category', 'description', 'solution', 'effect'] : ['title', 'category', 'location', 'description'];
  const missing = req.filter((k) => !String(f[k]).trim());
  const err = (k) => tried && missing.includes(k);
  const submit = (e) => { e.preventDefault(); setTried(true); if (!missing.length) onSubmit({ ...f, type }); };
  const tabs = <TextTabs onNavy={mobile} tabs={[{ k: 'problem', l: 'Проблема' }, { k: 'kaizen', l: 'Kaizen-улучшение' }]} value={type} onChange={setType} />;
  const topFields = (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2"><input aria-label="Наименование" className={cx('fp-input', mobile && 'on-navy', err('title') && 'err')} value={f.title} onChange={set('title')} placeholder={isK ? 'Название идеи, например «QR-навигация»' : 'Что случилось, например «Не работает ТСД»'} /></div>
      <select aria-label="Категория" className={cx('fp-input', mobile && 'on-navy', err('category') && 'err')} value={f.category} onChange={set('category')}>
        <option value="">Категория{' *'}</option>
        {(isK ? KAIZEN_CATS : PROBLEM_CATS).map((c) => <option key={c}>{c}</option>)}
      </select>
      <div>
        <input aria-label="Место" list="fp-locations" className={cx('fp-input', mobile && 'on-navy', err('location') && 'err')} value={f.location} onChange={set('location')} placeholder={isK ? 'Место (если нужно)' : 'Место *'} />
        <datalist id="fp-locations">{LOCATIONS.map((l) => <option key={l} value={l} />)}</datalist>
      </div>
    </div>
  );
  const rest = (
    <div className="space-y-4">
      <Field label={isK ? 'Описание текущей потери / проблемы' : 'Описание'} required><textarea rows={3} className={cx('fp-input', err('description') && 'err')} value={f.description} onChange={set('description')} placeholder={isK ? 'Где теряется время, ресурсы или возникают ошибки' : 'Что случилось и как это влияет на работу'} /></Field>
      <Field label={isK ? 'Предлагаемый способ решения' : 'Способ решения (по желанию)'} required={isK}><textarea rows={2} className={cx('fp-input', err('solution') && 'err')} value={f.solution} onChange={set('solution')} /></Field>
      {isK && <Field label="Ожидаемый эффект" required hint="Экономия времени, ресурсов, снижение ошибок — лучше в цифрах"><textarea rows={2} className={cx('fp-input', err('effect') && 'err')} value={f.effect} onChange={set('effect')} placeholder="−15% времени комплектации, −20 ошибок в месяц" /></Field>}
      <div><div className="mb-1.5 text-sm font-bold">Фотография {isK ? '(при необходимости)' : '(при наличии возможности)'}</div><PhotoPicker value={f.photo} onChange={(p) => setF({ ...f, photo: p })} /></div>
      {tried && missing.length > 0 && <div className="rounded-xl bg-pink-soft px-4 py-3 fs-15 font-semibold text-pink">Заполните обязательные поля, отмеченные звёздочкой.</div>}
      <Btn type="submit" full><ArrowRight size={18} />{isK ? 'Отправить инициативу' : 'Отправить заявку'}</Btn>
      <p className="text-center fs-13 text-muted">Номер, дата и автор проставятся автоматически. Администратор получит уведомление.</p>
    </div>
  );
  if (mobile) {
    return (
      <form onSubmit={submit} noValidate>
        <MHeader title="Новое обращение" onBack={onCancel}>
          <div className="mt-1">{tabs}</div>
          <div className="mt-4">{topFields}</div>
        </MHeader>
        <div className="px-4 py-5">{rest}</div>
      </form>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <div className="rounded-2xl bg-navy p-5">{tabs}<div className="mt-4">{topFields}</div></div>
      <Card className="mt-4">{rest}</Card>
    </form>
  );
}

/* =========================================================================
   Списки с вкладками, фильтрами-«чипсами» и поиском
   ========================================================================= */
function MHeader({ title, onBack, right, children }) {
  return (
    <div className="bg-navy px-4 pb-5 text-white">
      <div className="relative flex h-12 items-center justify-center">
        {onBack && <button type="button" onClick={onBack} aria-label="Назад" className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"><ArrowRight size={24} className="rotate-180" /></button>}
        <div className="fs-17 font-bold">{title}</div>
        {right && <div className="absolute right-0">{right}</div>}
      </div>
      {children}
    </div>
  );
}

function Browser({ mobile, title, onBack, headerRight, heading, headerExtra, typeTabs = true, filters, items, initialFilter, people, now, onOpen, show, grid }) {
  const [type, setType] = useState('all');
  const [f, setF] = useState(initialFilter || filters[0].label);
  const [q, setQ] = useState('');
  const base = items.filter((t) => type === 'all' || t.type === type);
  const flt = filters.find((x) => x.label === f) || filters[0];
  const shown = base.filter(flt.test).filter((t) => !q || `${t.id} ${t.title} ${t.location}`.toLowerCase().includes(q.toLowerCase())).sort(byNew);
  const tabs = typeTabs && <TextTabs onNavy={mobile} tabs={[{ k: 'all', l: 'Все', n: items.length }, { k: 'problem', l: 'Проблемы', n: items.filter((t) => t.type === 'problem').length }, { k: 'kaizen', l: 'Kaizen', n: items.filter((t) => t.type === 'kaizen').length }]} value={type} onChange={setType} />;
  const chips = <Chips items={filters.map((x) => ({ label: x.label, count: base.filter(x.test).length }))} value={f} onChange={setF} />;
  const list = (
    <div className={cx(grid ? 'grid grid-cols-1 gap-3 xl:grid-cols-2' : 'space-y-3')}>
      {shown.map((t) => <TicketCard key={t.id} t={t} people={people} now={now} onOpen={onOpen} show={show} />)}
      {!shown.length && <Empty text="Здесь пока ничего нет" />}
    </div>
  );
  if (mobile) {
    return (
      <div>
        <MHeader title={title} onBack={onBack} right={headerRight}>
          {headerExtra}
          {tabs && <div className="mt-1">{tabs}</div>}
          <div className="mt-4"><SearchBox value={q} onChange={setQ} onNavy /></div>
        </MHeader>
        <div className="px-4 py-6">
          <h2 className="fs-28 font-bold">{heading}</h2>
          <div className="no-scrollbar -mx-4 mt-4 overflow-x-auto px-4 pb-1">{chips}</div>
          <div className="mt-4">{list}</div>
        </div>
      </div>
    );
  }
  return (
    <div>
      {headerExtra}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">{tabs || <span />}<div className="w-full max-w-sm"><SearchBox value={q} onChange={setQ} /></div></div>
        <div className="no-scrollbar mt-4 overflow-x-auto pb-1">{chips}</div>
      </Card>
      <h2 className="mb-4 mt-6 fs-22 font-bold">{heading} · {shown.length}</h2>
      {list}
    </div>
  );
}

const userFilters = (now) => [
  { label: 'Все', test: () => true },
  { label: 'Активные', test: (t) => !FINAL.includes(t.status) },
  { label: 'Ждут оценки', test: (t) => ['Выполнена', 'Внедрено'].includes(t.status) },
  { label: 'Закрытые', test: (t) => ['Закрыта', 'Отклонена'].includes(t.status) },
  { label: 'Просроченные', test: (t) => isOverdue(t, now) },
];
const staffFilters = (now) => [
  { label: 'Активные', test: (t) => !FINAL.includes(t.status) && t.status !== 'На проверке' },
  { label: 'Новые', test: (t) => ['Назначен исполнитель', 'Запланировано', 'Возвращена на доработку'].includes(t.status) },
  { label: 'В работе', test: (t) => ['Принята в работу', 'На этапе внедрения'].includes(t.status) },
  { label: 'На проверке', test: (t) => t.status === 'На проверке' },
  { label: 'Завершённые', test: (t) => DONE.includes(t.status) },
  { label: 'Просроченные', test: (t) => isOverdue(t, now) },
  { label: 'Все', test: () => true },
];
const adminFilters = (now) => [
  { label: 'Все', test: () => true },
  { label: 'Новые', test: (t) => ['Новая', 'На рассмотрении'].includes(t.status) },
  { label: 'Назначены', test: (t) => ['Назначен исполнитель', 'Одобрено', 'Запланировано'].includes(t.status) },
  { label: 'В работе', test: (t) => ['Принята в работу', 'На этапе внедрения'].includes(t.status) },
  { label: 'На проверке', test: (t) => t.status === 'На проверке' },
  { label: 'На доработке', test: (t) => t.status === 'Возвращена на доработку' },
  { label: 'Выполнены', test: (t) => ['Выполнена', 'Внедрено'].includes(t.status) },
  { label: 'Закрыты', test: (t) => t.status === 'Закрыта' },
  { label: 'Отклонены', test: (t) => t.status === 'Отклонена' },
  { label: 'Просрочены', test: (t) => isOverdue(t, now) },
];
const kaizenFilters = (now) => [
  { label: 'Все', test: () => true },
  { label: 'На рассмотрении', test: (t) => ['Новая', 'На рассмотрении'].includes(t.status) },
  { label: 'Запланировано', test: (t) => ['Одобрено', 'Запланировано'].includes(t.status) },
  { label: 'Внедряются', test: (t) => ['На этапе внедрения', 'На проверке', 'Возвращена на доработку'].includes(t.status) },
  { label: 'Внедрено', test: (t) => ['Внедрено', 'Закрыта'].includes(t.status) },
  { label: 'Отклонены', test: (t) => t.status === 'Отклонена' },
  { label: 'Просрочены', test: (t) => isOverdue(t, now) },
];

/* ---------- уведомления и профиль ---------- */
function Notifications({ list, onOpen, onReadAll, now }) {
  const [tab, setTab] = useState('all');
  const shown = tab === 'unread' ? list.filter((n) => !n.read) : list;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TextTabs tabs={[{ k: 'all', l: 'Все', n: list.length }, { k: 'unread', l: 'Непрочитанные', n: list.filter((n) => !n.read).length }]} value={tab} onChange={setTab} />
        <button type="button" className="fs-15 font-bold text-brand" onClick={onReadAll}>Прочитать все</button>
      </div>
      <div className="space-y-2.5">
        {shown.map((n) => (
          <button key={n.id} type="button" onClick={() => onOpen(n.ticketId, n.id)} className="flex w-full gap-3 rounded-2xl bg-white p-4 text-left shadow-card hover:shadow-lg">
            <span className={cx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', n.read ? 'bg-hair' : 'bg-brand')} />
            <span className="min-w-0 flex-1"><span className={cx('block fs-15 text-ink', !n.read && 'font-bold')}>{n.text}</span><span className="mt-0.5 block fs-13 text-muted">{ago(n.t, now)} · {n.ticketId}</span></span>
            <ArrowRight size={18} className="mt-1 shrink-0 text-muted" />
          </button>
        ))}
        {!shown.length && <Empty text="Уведомлений нет" />}
      </div>
    </div>
  );
}

const RIGHTS = {
  user: 'Подача проблем и Kaizen-инициатив, просмотр своих обращений и статусов, уведомления, подтверждение результата, оценка 1–5 и повторное открытие.',
  staff: 'Только назначенные вам задачи: принятие в работу, причина задержки, фото «До/После», отчёт администратору.',
  admin: 'Классификация и приоритеты, назначение исполнителей и сроков, рассмотрение инициатив, проверка отчётов, учётные записи, аналитика KPI.',
};
function BindingRow({ title, I, b, isHere, canManageHere, canRemote, onRegen, onUnbind, emptyText }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="border-t border-hair pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-2 fs-15 font-bold"><I size={17} className="text-brand" />{title}</div>
      {b ? <p className="mt-1 fs-15 text-ink">{isHere ? <b>Это устройство</b> : 'Привязано'}: {b.label}, с {fmtDate(b.boundAt)}.</p> : <p className="mt-1 fs-15 text-muted">{emptyText}</p>}
      {b && (canManageHere || canRemote) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {canManageHere && <Btn variant="line" size="sm" onClick={onRegen}><RotateCcw size={16} />Новый код восстановления</Btn>}
          {!confirm
            ? <Btn variant="pink" size="sm" onClick={() => setConfirm(true)}><XCircle size={16} />{canManageHere ? 'Отвязать это устройство' : 'Отвязать'}</Btn>
            : <><Btn variant="pink" size="sm" onClick={() => { setConfirm(false); onUnbind(); }}>Да, отвязать</Btn><Btn variant="line" size="sm" onClick={() => setConfirm(false)}>Отмена</Btn></>}
        </div>
      )}
    </div>
  );
}

function AdminDeviceCard({ info }) {
  if (!info) return null;
  const onPc = info.here === 'pc';
  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-2 fs-17 font-bold"><Shield size={18} className="text-brand" />Устройства администратора</h3>
      <div className="space-y-3">
        <BindingRow title="Компьютер · полная админ-панель" I={Monitor} b={info.binding} isHere={info.isAdminDevice} canManageHere={onPc && info.isAdminDevice} canRemote={false}
          onRegen={() => info.onRegen('pc')} onUnbind={() => info.onUnbind('pc')} emptyText="Не привязан. Привязка выполняется при первом входе администратора на компьютере." />
        <BindingRow title="Телефон · мобильный кабинет" I={Smartphone} b={info.phoneBinding} isHere={info.isAdminPhone} canManageHere={info.isAdminPhone} canRemote={onPc && info.isAdminDevice}
          onRegen={() => info.onRegen('phone')} onUnbind={() => info.onUnbind('phone')} emptyText="Не привязан. Войдите как администратор в мобильном приложении на своём телефоне, чтобы привязать его." />
      </div>
      <p className="mt-3 fs-13 text-muted">На других устройствах вход администратора закрыт. Если телефон потерян, отвяжите его с привязанного компьютера.</p>
    </Card>
  );
}

function ChangePin({ onChangePin }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ old: '', next: '', again: '' });
  const [msg, setMsg] = useState({ ok: false, text: '' });
  if (!onChangePin) return null;
  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(f.next)) return setMsg({ ok: false, text: 'Новый PIN — 4 цифры.' });
    if (f.next !== f.again) return setMsg({ ok: false, text: 'Новый PIN и повтор не совпадают.' });
    const r = onChangePin(f.old, f.next);
    if (r) return setMsg({ ok: false, text: r });
    setF({ old: '', next: '', again: '' });
    setOpen(false);
    return setMsg({ ok: true, text: 'PIN-код изменён и сохранён в базе.' });
  };
  return (
    <Card>
      <div className="flex items-center justify-between gap-3"><h3 className="fs-17 font-bold">PIN-код</h3>{!open && <button type="button" className="fs-15 font-bold text-brand" onClick={() => { setOpen(true); setMsg({ ok: false, text: '' }); }}>Сменить</button>}</div>
      {!open && msg.ok && <p className="mt-1 fs-15 font-semibold text-emerald-700">{msg.text}</p>}
      {open && (
        <form onSubmit={(e) => { submit(e); }} noValidate className="mt-3 space-y-2.5">
          <input aria-label="Текущий PIN" type="password" inputMode="numeric" className="fp-input" value={f.old} onChange={(e) => setF({ ...f, old: e.target.value.trim() })} placeholder="Текущий PIN" />
          <div className="grid grid-cols-2 gap-2">
            <input aria-label="Новый PIN-код" type="password" inputMode="numeric" className="fp-input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value.trim() })} placeholder="Новый PIN" />
            <input aria-label="Повтор PIN-кода" type="password" inputMode="numeric" className="fp-input" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value.trim() })} placeholder="Повтор" />
          </div>
          {msg.text && <div className={cx('fs-15 font-semibold', msg.ok ? 'text-emerald-700' : 'text-pink')}>{msg.text}</div>}
          <div className="flex flex-wrap gap-2"><Btn type="submit" size="sm">Сохранить PIN</Btn><Btn variant="line" size="sm" onClick={() => { setOpen(false); setF({ old: '', next: '', again: '' }); setMsg({ ok: false, text: '' }); }}>{msg.ok ? 'Готово' : 'Отмена'}</Btn></div>
        </form>
      )}
    </Card>
  );
}

function ProfileBody({ me, onLogout, onReset, adminDevice, onChangePin }) {
  return (
    <div className="space-y-3">
      <Card pad={false}>
        {[['Табельный номер', me.login], ['Должность', me.position], ['Роль', ROLE_LABEL[me.role]]].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 border-b border-hair px-5 py-4 last:border-b-0"><span className="fs-15 text-muted">{k}</span><span className="text-right fs-15 font-bold">{v}</span></div>
        ))}
      </Card>
      <Card><h3 className="mb-1 fs-17 font-bold">Права доступа</h3><p className="fs-15 text-ink">{RIGHTS[me.role]}</p></Card>
      <ChangePin onChangePin={onChangePin} />
      {me.role === 'admin' && <AdminDeviceCard info={adminDevice} />}
      <Btn variant="line" full onClick={onLogout}><ArrowRight size={18} />Выйти из учётной записи</Btn>
      <p className="text-center fs-13 text-muted">Чтобы войти под другой ролью, выйдите и введите свой табельный номер и PIN.</p>
      {onReset && <Btn variant="line" full onClick={onReset}><RotateCcw size={18} />Сбросить демо-заявки (учётные записи сохранятся)</Btn>}
    </div>
  );
}

/* =========================================================================
   Вход и регистрация
   ========================================================================= */
function RememberBox({ mobile, value, onChange }) {
  return (
    <label className={cx('flex cursor-pointer items-center gap-2.5 py-1 fs-15', mobile ? 'text-white' : 'text-ink')}>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0" style={{ accentColor: '#0062E3' }} />
      Запомнить вход на этом устройстве
    </label>
  );
}
function SavedAccounts({ mobile, saved, onQuick, onForget, onError }) {
  if (!saved || !saved.length) return null;
  return (
    <div className="mt-6">
      <div className={cx('fs-13 font-bold', mobile ? 'text-soft' : 'text-muted')}>Сохранённые входы на этом устройстве</div>
      <div className="mt-2 space-y-2">
        {saved.map(({ id, person: p }) => (
          <div key={id} className={cx('flex items-center gap-1 rounded-xl', mobile ? 'bg-navy-2 text-white' : 'bg-page')}>
            <button type="button" onClick={() => onError(onQuick(id) || '', p)} aria-label={`Войти как ${p.name}`} className={cx('flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-left transition', mobile ? 'hover:bg-white/10' : 'hover:bg-hair')}>
              <Avatar person={p} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate fs-15 font-bold">{p.name}</span>
                <span className={cx('block fs-13', mobile ? 'text-soft' : 'text-muted')}>{ROLE_LABEL[p.role]} · Таб. № {p.login} · PIN ••••</span>
              </span>
              <span className={cx('shrink-0 rounded-lg px-2.5 py-1 fs-13 font-bold', mobile ? 'bg-brand text-white' : 'bg-brand text-white')}>Войти</span>
            </button>
            <button type="button" onClick={() => onForget(id)} aria-label={`Забыть вход ${p.name}`} title="Убрать с этого устройства" className={cx('mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full', mobile ? 'text-soft hover:bg-white/10 hover:text-white' : 'text-muted hover:bg-hair')}><XCircle size={18} /></button>
          </div>
        ))}
      </div>
      <p className={cx('mt-2 fs-13', mobile ? 'text-soft' : 'text-muted')}>Нажмите на карточку, чтобы войти без ввода данных. Крестик убирает вход с этого устройства.</p>
    </div>
  );
}

function AuthPanel({ mobile, people, onLogin, onRegister, notice, allowAdmin = true, showDemo = false, saved, onQuick, onForget }) {
  const [tab, setTab] = useState('login');
  const [demoOpen, setDemoOpen] = useState(false);
  const [remember, setRemember] = useState(true);
  const [login, setLogin] = useState('');
  const [pin, setPin] = useState('');
  const [reg, setReg] = useState({ name: '', position: '', login: '', pin: '' });
  const [error, setError] = useState('');
  const doLogin = (e) => { e.preventDefault(); const r = onLogin(login.trim(), pin.trim(), remember); setError(r || ''); };
  const doReg = (e) => {
    e.preventDefault();
    if (reg.name.trim().length < 3 || reg.position.trim().length < 3) return setError('Укажите ФИО и должность.');
    if (!/^\d{4}$/.test(reg.login.trim())) return setError('Табельный номер — 4 цифры.');
    if (!/^\d{4}$/.test(reg.pin.trim())) return setError('PIN-код — 4 цифры.');
    const r = onRegister({ name: reg.name.trim(), position: reg.position.trim(), login: reg.login.trim(), pin: reg.pin.trim() }, remember);
    return setError(r || '');
  };
  const demo = (allowAdmin ? ['u1', 'a1', 's1'] : ['u1', 's1']).map((id) => people.find((p) => p.id === id)).filter(Boolean);
  const inCls = cx('fp-input', mobile && 'on-navy');
  return (
    <div>
      <TextTabs onNavy={mobile} tabs={[{ k: 'login', l: 'Вход' }, { k: 'reg', l: 'Регистрация' }]} value={tab} onChange={(k) => { setTab(k); setError(''); }} />
      {notice && <div className="mt-4 rounded-xl bg-pink-soft px-4 py-3 fs-15 font-semibold text-pink">{notice}</div>}
      {tab === 'login' ? (
        <form onSubmit={doLogin} className="mt-4 space-y-2.5" noValidate>
          <input aria-label="Табельный номер" className={inCls} inputMode="numeric" value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Табельный номер, например 1001" />
          <input aria-label="PIN-код" type="password" inputMode="numeric" className={inCls} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN-код" />
          <RememberBox mobile={mobile} value={remember} onChange={setRemember} />
          {error && <div className="fs-15 font-semibold text-pink">{error}</div>}
          <Btn type="submit" full>Войти</Btn>
        </form>
      ) : (
        <form onSubmit={doReg} className="mt-4 space-y-2.5" noValidate>
          <input aria-label="ФИО" className={inCls} value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} placeholder="ФИО, например Бауыржан Н." />
          <input aria-label="Должность" className={inCls} value={reg.position} onChange={(e) => setReg({ ...reg, position: e.target.value })} placeholder="Должность, например Комплектовщик" />
          <div className="grid grid-cols-2 gap-2">
            <input aria-label="Новый табельный номер" className={inCls} inputMode="numeric" value={reg.login} onChange={(e) => setReg({ ...reg, login: e.target.value })} placeholder="Таб. № (4 цифры)" />
            <input aria-label="Новый PIN" type="password" inputMode="numeric" className={inCls} value={reg.pin} onChange={(e) => setReg({ ...reg, pin: e.target.value })} placeholder="PIN (4 цифры)" />
          </div>
          <RememberBox mobile={mobile} value={remember} onChange={setRemember} />
          {error && <div className="fs-15 font-semibold text-pink">{error}</div>}
          <Btn type="submit" full>Зарегистрироваться</Btn>
          <p className={cx('fs-13', mobile ? 'text-soft' : 'text-muted')}>Новая учётная запись получает роль «Пользователь». Роль персонала или администратора назначает администратор.</p>
        </form>
      )}
      {tab === 'login' && <SavedAccounts mobile={mobile} saved={saved} onQuick={onQuick} onForget={onForget} onError={(msg, p) => { setError(msg); if (msg && p) { setLogin(p.login); setPin(''); } }} />}
      {showDemo && <button type="button" onClick={() => setDemoOpen((o) => !o)} aria-expanded={demoOpen} className={cx('mt-6 fs-13 font-bold', mobile ? 'text-soft' : 'text-muted')}>{demoOpen ? 'Скрыть демо-учётные записи' : 'Показать демо-учётные записи для защиты'}</button>}
      {showDemo && demoOpen && <div className="mt-2 space-y-2">
        {demo.map((p) => (
          <button key={p.id} type="button" onClick={() => setError(onLogin(p.login, p.pin) || '')} className={cx('flex w-full items-center gap-3 rounded-xl p-3 text-left transition', mobile ? 'bg-navy-2 text-white hover:bg-white/10' : 'bg-page hover:bg-hair')}>
            <Avatar person={p} size={36} />
            <span className="min-w-0 flex-1"><span className="block fs-15 font-bold">{ROLE_LABEL[p.role]} · {p.name}</span><span className={cx('block fs-13', mobile ? 'text-soft' : 'text-muted')}>Таб. № {p.login} · PIN {p.pin}</span></span>
            <ArrowRight size={18} />
          </button>
        ))}
      </div>}
    </div>
  );
}

/* =========================================================================
   Экраны мобильного приложения
   ========================================================================= */
function RoundAction({ I, label, onClick, count }) {
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-2.5">
      <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white transition group-hover:scale-105"><I size={30} />
        {count > 0 && <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-pink-600 px-1.5 text-xs font-bold text-white">{count}</span>}
      </span>
      <span className="fs-17 font-bold text-white">{label}</span>
    </button>
  );
}
function NavyTile({ I, tint, label, value, onClick }) {
  return (
    <button type="button" onClick={onClick} className="tile flex shrink-0 flex-col justify-between rounded-2xl bg-navy p-4 text-left text-white transition hover:bg-navy-2">
      <span className={cx('flex h-10 w-10 items-center justify-center rounded-full', tint)}><I size={20} /></span>
      <span><span className="block fs-22 font-bold">{value}</span><span className="block fs-15 font-semibold">{label}</span></span>
    </button>
  );
}

function MUserHome({ me, db, now, go, open, unread }) {
  const mine = db.tickets.filter((t) => t.authorId === me.id);
  const waiting = mine.filter((t) => ['Выполнена', 'Внедрено'].includes(t.status));
  const active = mine.filter((t) => !FINAL.includes(t.status));
  return (
    <div>
      <div className="bg-navy px-5 pb-8 pt-3 text-white">
        <div className="flex items-center justify-between"><Logo /><BellBtn count={unread} onClick={() => go('notifs')} /></div>
        <p className="mt-2 fs-15 text-soft">Добрый день, {me.name}! {me.position}</p>
        <div className="mt-7 grid grid-cols-3 gap-2">
          <RoundAction I={AlertTriangle} label="Проблема" onClick={() => go('new', { newType: 'problem' })} />
          <RoundAction I={Lightbulb} label="Kaizen" onClick={() => go('new', { newType: 'kaizen' })} />
          <RoundAction I={FileText} label="Мои заявки" onClick={() => go('mine')} />
        </div>
      </div>
      <div className="bg-white pb-6 pt-6">
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
          <NavyTile I={Star} tint="bg-emerald-100 text-emerald-700" value={waiting.length} label="Ждут оценки" onClick={() => go('mine', { filter: 'Ждут оценки' })} />
          <NavyTile I={Wrench} tint="bg-blue-100 text-blue-700" value={active.length} label="В работе" onClick={() => go('mine', { filter: 'Активные' })} />
          <NavyTile I={Bell} tint="bg-pink-100 text-pink-700" value={unread} label="Уведомления" onClick={() => go('notifs')} />
          <NavyTile I={CheckCircle2} tint="bg-gray-100 text-gray-700" value={mine.filter((t) => t.status === 'Закрыта').length} label="Закрыто" onClick={() => go('mine', { filter: 'Закрытые' })} />
        </div>
        <div className="mx-5 mt-6 rounded-3xl bg-brand p-6">
          {waiting.length ? (
            <>
              <h2 className="fs-34 font-extrabold text-ink">Оцените результат по {waiting[0].id}</h2>
              <p className="mt-3 text-base text-ink">Работа выполнена: «{waiting[0].title}». Подтвердите результат или верните на доработку.</p>
              <button type="button" onClick={() => open(waiting[0].id)} className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-base font-bold text-navy"><Star size={18} />Оценить</button>
            </>
          ) : (
            <>
              <h2 className="fs-34 font-extrabold text-ink">Нашли потерю? Предложите улучшение</h2>
              <p className="mt-3 text-base text-ink">Каждая идея проходит оценку целесообразности. Ожидаемый эффект указывайте в цифрах.</p>
              <button type="button" onClick={() => go('new', { newType: 'kaizen' })} className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-base font-bold text-navy"><Lightbulb size={18} />Предложить Kaizen</button>
            </>
          )}
        </div>
      </div>
      <div className="px-4 py-6">
        <SectionTitle right={<button type="button" onClick={() => go('mine')} className="fs-15 font-bold text-brand">Все</button>}>Последние обращения</SectionTitle>
        <div className="space-y-3">{mine.slice().sort(byNew).slice(0, 3).map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}{!mine.length && <Empty text="Вы ещё не подавали обращений" />}</div>
      </div>
    </div>
  );
}

function MAdminHome({ db, now, go, open, unread }) {
  const k = computeKpi(db.tickets, now);
  const incoming = db.tickets.filter((t) => ['Новая', 'На рассмотрении'].includes(t.status)).sort(byNew);
  const check = db.tickets.filter((t) => t.status === 'На проверке');
  return (
    <div>
      <div className="bg-navy px-5 pb-8 pt-3 text-white">
        <div className="flex items-center justify-between"><Logo /><BellBtn count={unread} onClick={() => go('notifs')} /></div>
        <p className="mt-2 fs-15 text-soft">Панель администратора · смена хаба</p>
        <div className="mt-7 grid grid-cols-3 gap-2">
          <RoundAction I={AlertTriangle} label="Входящие" count={db.tickets.filter((t) => t.type === 'problem' && ['Новая', 'На рассмотрении'].includes(t.status)).length} onClick={() => go('requests', { filter: 'Новые' })} />
          <RoundAction I={Lightbulb} label="Kaizen" count={db.tickets.filter((t) => t.type === 'kaizen' && ['Новая', 'На рассмотрении'].includes(t.status)).length} onClick={() => go('kaizen', { filter: 'На рассмотрении' })} />
          <RoundAction I={CheckCircle2} label="Проверка" count={k.onCheck} onClick={() => go('control')} />
        </div>
      </div>
      <div className="bg-white pb-6 pt-6">
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
          <NavyTile I={CheckCircle2} tint="bg-emerald-100 text-emerald-700" value={k.donePct} label="Выполнено" onClick={() => go('requests')} />
          <NavyTile I={AlertTriangle} tint="bg-pink-100 text-pink-700" value={k.overdue} label="Просрочено" onClick={() => go('control')} />
          <NavyTile I={Star} tint="bg-amber-100 text-amber-700" value={k.sat ? k.sat.toFixed(1).replace('.', ',') : '—'} label="Оценка из 5" onClick={() => go('control')} />
          <NavyTile I={Lightbulb} tint="bg-blue-100 text-blue-700" value={k.kzPct} label="Kaizen внедрено" onClick={() => go('kaizen')} />
        </div>
      </div>
      <div className="space-y-6 px-4 py-6">
        <div><SectionTitle>Входящие · {incoming.length}</SectionTitle><div className="space-y-3">{incoming.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} show="author" />)}{!incoming.length && <Empty text="Новых обращений нет" />}</div></div>
        <div><SectionTitle>Ждут проверки · {check.length}</SectionTitle><div className="space-y-3">{check.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}{!check.length && <Empty text="Отчётов на проверке нет" />}</div></div>
      </div>
    </div>
  );
}

function ControlBody({ db, now, open, wide }) {
  const tk = db.tickets;
  const cols = [
    { title: 'Просрочено', tone: 'text-pink', items: tk.filter((t) => isOverdue(t, now)), empty: 'Просроченных нет' },
    { title: 'Срок истекает за 24 ч', tone: 'text-orange-700', items: tk.filter((t) => dueSoon(t, now)), empty: 'Ближайших сроков нет' },
    { title: 'На проверке у администратора', tone: 'text-brand', items: tk.filter((t) => t.status === 'На проверке'), empty: 'Отчётов на проверке нет' },
    { title: 'Возвращены на доработку', tone: 'text-pink', items: tk.filter((t) => t.status === 'Возвращена на доработку'), empty: 'Возвратов нет' },
  ];
  return (
    <div className={cx('grid gap-6', wide ? 'grid-cols-2' : 'grid-cols-1')}>
      {cols.map((c) => (
        <div key={c.title}>
          <h3 className={cx('mb-3 fs-22 font-bold', c.tone)}>{c.title} · {c.items.length}</h3>
          <div className="space-y-3">{c.items.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}{!c.items.length && <Empty text={c.empty} />}</div>
        </div>
      ))}
    </div>
  );
}

const MOBILE_NAV = {
  user: [{ k: 'home', l: 'Главная', I: Package }, { k: 'mine', l: 'Заявки', I: FileText }, { k: 'new', l: 'Создать', I: Plus }, { k: 'notifs', l: 'Уведомления', I: Bell }, { k: 'profile', l: 'Профиль', I: User }],
  staff: [{ k: 'tasks', l: 'Задачи', I: Wrench }, { k: 'notifs', l: 'Уведомления', I: Bell }, { k: 'profile', l: 'Профиль', I: User }],
  admin: [{ k: 'home', l: 'Панель', I: BarChart3 }, { k: 'requests', l: 'Заявки', I: AlertTriangle }, { k: 'kaizen', l: 'Kaizen', I: Lightbulb }, { k: 'control', l: 'Контроль', I: Clock }, { k: 'profile', l: 'Профиль', I: User }],
};

function MobileApp({ me, db, now, nav, setNav, actions, onCreate, auth, notice, gate }) {
  const scrollRef = useRef(null);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [nav.screen, nav.selId]);
  const myNotifs = me ? db.notifs.filter((n) => n.to === me.id).sort((a, b) => b.t - a.t) : [];
  const unread = myNotifs.filter((n) => !n.read).length;
  const visible = !me ? [] : me.role === 'admin' ? db.tickets : me.role === 'staff' ? db.tickets.filter((t) => t.assigneeId === me.id) : db.tickets.filter((t) => t.authorId === me.id);
  const sel = nav.selId && visible.find((t) => t.id === nav.selId);
  const go = (screen, extra = {}) => setNav({ screen, selId: null, filter: null, ...extra });
  const open = (id, notifId) => { if (notifId) auth.readOne(notifId); setNav({ selId: id }); };
  const light = !!sel;
  const now2 = new Date(now);

  let body;
  if (gate) {
    body = <AdminGate mobile gate={gate} auth={auth} />;
  } else if (!me) {
    body = (
      <div className="min-h-full bg-navy px-5 pb-8 pt-6 text-white">
        <Logo />
        <h1 className="mt-8 fs-34 font-extrabold">Kaizen-система логистического хаба</h1>
        <p className="mt-3 fs-15 text-soft">Сообщайте о проблемах, предлагайте улучшения и следите за их выполнением.</p>
        <div className="mt-7"><AuthPanel mobile allowAdmin={false} people={db.people} onLogin={auth.login} onRegister={auth.register} notice={notice} saved={auth.saved} onQuick={auth.quickLogin} onForget={auth.forget} /></div>
      </div>
    );
  } else if (sel) {
    body = (
      <div className="bg-detail px-4 pb-8">
        <button type="button" onClick={() => setNav({ selId: null })} aria-label="Назад" className="-ml-2 mb-2 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-white"><ArrowRight size={26} className="rotate-180" /></button>
        <TicketDetail t={sel} me={me} people={db.people} now={now} actions={actions} />
      </div>
    );
  } else {
    const bell = <BellBtn count={unread} onClick={() => go('notifs')} />;
    const common = { mobile: true, people: db.people, now, onOpen: open, headerRight: bell };
    const valid = [...MOBILE_NAV[me.role].map((n) => n.k), 'notifs'];
    const s = valid.includes(nav.screen) ? nav.screen : MOBILE_NAV[me.role][0].k;
    if (me.role === 'user' && s === 'home') body = <MUserHome me={me} db={db} now={now} go={go} open={open} unread={unread} />;
    else if (me.role === 'user' && s === 'mine') body = <Browser key={`m-${nav.filter}`} {...common} title="Мои обращения" heading={`Ваши обращения: ${visible.length}`} filters={userFilters(now)} initialFilter={nav.filter} items={visible} />;
    else if (me.role === 'user' && s === 'new') body = <NewTicketForm key={nav.newType} mobile type={nav.newType || 'problem'} setType={(k) => setNav({ newType: k })} onSubmit={(f) => { const id = onCreate(me, f); setNav({ screen: 'mine', selId: id, filter: null }); }} onCancel={() => go('home')} />;
    else if (me.role === 'staff' && s === 'tasks') {
      const od = visible.filter((t) => isOverdue(t, now)).length;
      body = <Browser key={`t-${nav.filter}`} {...common} title="Мои задачи" heading={`Назначено вам: ${visible.filter((t) => !FINAL.includes(t.status)).length}`} filters={staffFilters(now)} initialFilter={nav.filter} items={visible}
        headerExtra={<div className="mb-4 mt-1 grid grid-cols-3 gap-2">{[['Активные', visible.filter((t) => !FINAL.includes(t.status)).length], ['Просрочено', od], ['Выполнено', visible.filter((t) => DONE.includes(t.status)).length]].map(([l, v]) => <div key={l} className="rounded-lg bg-white px-3 py-2 text-ink"><div className={cx('fs-22 font-bold', l === 'Просрочено' && v ? 'text-pink' : '')}>{v}</div><div className="fs-13 text-muted">{l}</div></div>)}</div>} />;
    } else if (me.role === 'admin' && s === 'home') body = <MAdminHome db={db} now={now} go={go} open={open} unread={unread} />;
    else if (me.role === 'admin' && s === 'requests') body = <Browser key={`r-${nav.filter}`} {...common} typeTabs={false} title="Управление заявками" heading="Проблемы" filters={adminFilters(now)} initialFilter={nav.filter} items={db.tickets.filter((t) => t.type === 'problem')} />;
    else if (me.role === 'admin' && s === 'kaizen') body = <Browser key={`k-${nav.filter}`} {...common} typeTabs={false} title="Kaizen-предложения" heading="Банк инициатив" filters={kaizenFilters(now)} initialFilter={nav.filter} items={db.tickets.filter((t) => t.type === 'kaizen')} show="author" />;
    else if (me.role === 'admin' && s === 'control') body = <div><MHeader title="Контроль исполнения" right={bell}><p className="text-center fs-15 text-soft">Сроки, проверки и возвраты</p></MHeader><div className="px-4 py-6"><ControlBody db={db} now={now} open={open} /></div></div>;
    else if (s === 'notifs') body = <div><MHeader title="Уведомления" onBack={() => go(MOBILE_NAV[me.role][0].k)} /><div className="px-4 py-6"><Notifications list={myNotifs} onOpen={open} onReadAll={auth.readAll} now={now} /></div></div>;
    else if (s === 'profile') {
      body = (
        <div>
          <MHeader title="Профиль" right={bell}>
            <div className="mt-2 flex items-center gap-4"><Avatar person={me} size={60} /><div><div className="fs-22 font-bold">{me.name}</div><div className="fs-15 text-soft">{me.position}</div><span className="mt-1 inline-block rounded-md bg-brand px-2 py-0.5 fs-13 font-bold">{ROLE_LABEL[me.role]}</span></div></div>
          </MHeader>
          <div className="px-4 py-6"><ProfileBody me={me} onLogout={auth.logout} onReset={auth.reset} onChangePin={auth.changePin} adminDevice={auth.adminDevice} /></div>
        </div>
      );
    } else body = <Empty text="Раздел недоступен для вашей роли" />;
  }

  const navItems = me && !gate ? MOBILE_NAV[me.role] : [];
  return (
    <div className="phone relative shrink-0 rounded-3xl border-8 border-gray-900 bg-gray-900 shadow-2xl" style={{ borderRadius: 54, borderWidth: 12 }}>
      <div className="notch absolute left-1/2 top-2 z-30 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />
      <div className={cx('screen relative flex h-full flex-col overflow-hidden', light ? 'bg-detail' : 'bg-page')} style={{ borderRadius: 42 }}>
        <div className={cx('sbar flex shrink-0 items-center justify-between px-8 pb-1 pt-3 fs-15 font-bold', light ? 'bg-detail text-ink' : 'bg-navy text-white')}>
          <span>{pad(now2.getHours())}:{pad(now2.getMinutes())}</span>
          <span className="flex items-center gap-1.5 fs-13">LTE<span className={cx('inline-block h-3 w-6 rounded border p-px', light ? 'border-gray-900' : 'border-white')}><span className={cx('block h-full w-3/4 rounded-sm', light ? 'bg-gray-900' : 'bg-white')} /></span></span>
        </div>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        {me && (
          <nav className="flex shrink-0 items-stretch justify-around border-t border-hair bg-white px-1 pb-5 pt-2">
            {navItems.map((n) => {
              const on = !sel && (nav.screen === n.k || (!navItems.some((x) => x.k === nav.screen) && nav.screen !== 'notifs' && n.k === navItems[0].k));
              return (
                <button key={n.k} type="button" onClick={() => go(n.k, n.k === 'new' ? { newType: 'problem' } : {})} className={cx('relative flex min-w-0 flex-1 flex-col items-center gap-1 py-1 text-xs font-semibold', on ? 'text-brand' : 'text-muted')}>
                  <n.I size={24} strokeWidth={on ? 2.4 : 1.8} /><span className="navlbl">{n.l}</span>
                  {n.k === 'notifs' && unread > 0 && <span className="absolute right-1/4 top-0 h-2.5 w-2.5 rounded-full bg-pink-600" />}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   Компьютерная программа (ПК)
   ========================================================================= */
function KpiCard({ label, value, sub, I, tone = 'brand', wide }) {
  const tones = { brand: 'bg-brand-soft text-brand', ok: 'bg-emerald-50 text-emerald-700', pink: 'bg-pink-soft text-pink', amber: 'bg-amber-50 text-amber-700', navy: 'bg-navy text-white' };
  return (
    <Card className="flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2"><span className="fs-15 font-semibold text-muted">{label}</span>{I && <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', tones[tone])}><I size={18} /></span>}</div>
      <div className={cx('mt-3 font-bold tracking-tight text-ink', wide ? 'fs-28' : 'fs-22')}>{value}</div>
      {sub && <div className="mt-1 fs-13 text-muted">{sub}</div>}
    </Card>
  );
}
function BarList({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.k}>
          <div className="mb-1 flex justify-between gap-2 fs-15"><span className="text-ink">{r.k}</span><span className="font-bold tabular-nums">{r.v}</span></div>
          <div className="h-2.5 rounded-full bg-page"><div className={cx('h-2.5 rounded-full', r.c || 'bg-brand')} style={{ width: `${(r.v / max) * 100}%` }} /></div>
        </div>
      ))}
      {!rows.length && <div className="fs-15 text-muted">нет данных</div>}
    </div>
  );
}
function Donut({ parts }) {
  const total = parts.reduce((s, p) => s + p.v, 0);
  const R = 54; const C = 2 * Math.PI * R; let off = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg width="150" height="150" viewBox="0 0 140 140" className="shrink-0" role="img" aria-label="Распределение по статусам">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#EFF3F8" strokeWidth="20" />
        {total > 0 && parts.filter((p) => p.v > 0).map((p) => {
          const len = (p.v / total) * C;
          const el = <circle key={p.k} cx="70" cy="70" r={R} fill="none" stroke={p.c} strokeWidth="20" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />;
          off += len; return el;
        })}
        <text x="70" y="68" textAnchor="middle" style={{ fontSize: 28, fontWeight: 800, fill: '#161616' }}>{total}</text>
        <text x="70" y="88" textAnchor="middle" style={{ fontSize: 11, fill: '#545860' }}>обращений</text>
      </svg>
      <ul className="m-0 min-w-0 flex-1 list-none space-y-2 p-0">
        {parts.map((p) => <li key={p.k} className="flex items-center gap-2 fs-15"><span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: p.c }} /><span className="flex-1 text-ink">{p.k}</span><span className="font-bold tabular-nums">{p.v}</span></li>)}
      </ul>
    </div>
  );
}
function Trend({ tickets, now, days = 14 }) {
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const cols = Array.from({ length: days }, (_, i) => {
    const d0 = start.getTime() - (days - 1 - i) * 24 * H; const d1 = d0 + 24 * H;
    const inDay = (t) => t.createdAt >= d0 && t.createdAt < d1;
    return { d: d0, p: tickets.filter((t) => t.type === 'problem' && inDay(t)).length, k: tickets.filter((t) => t.type === 'kaizen' && inDay(t)).length };
  });
  const max = Math.max(2, ...cols.map((c) => c.p + c.k));
  return (
    <div>
      <div className="flex h-36 items-end gap-1">
        {cols.map((c) => (
          <div key={c.d} className="flex h-full flex-1 flex-col justify-end" title={`${fmtDay(c.d)}: проблем ${c.p}, Kaizen ${c.k}`}>
            {c.k > 0 && <div className="w-full rounded-t bg-brand" style={{ height: `${(c.k / max) * 100}%` }} />}
            {c.p > 0 && <div className={cx('w-full bg-navy', !c.k && 'rounded-t')} style={{ height: `${(c.p / max) * 100}%` }} />}
            {c.p + c.k === 0 && <div className="h-1 w-full rounded bg-hair" />}
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-2 fs-13 text-muted">
        <span>{fmtDay(cols[0].d)}</span>
        <span className="flex gap-3"><span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-navy" />Проблемы</span><span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-brand" />Kaizen</span></span>
        <span>сегодня</span>
      </div>
    </div>
  );
}

function AdminOverview({ db, now, open, go, wide }) {
  const k = computeKpi(db.tickets, now);
  const incoming = db.tickets.filter((t) => ['Новая', 'На рассмотрении'].includes(t.status)).sort(byNew);
  const check = db.tickets.filter((t) => t.status === 'На проверке');
  const log = db.tickets.flatMap((t) => t.history.map((h) => ({ ...h, id: t.id }))).sort((a, b) => b.t - a.t).slice(0, 7);
  return (
    <div className="space-y-6">
      <div className={cx('grid gap-4', wide ? 'grid-cols-4' : 'grid-cols-2')}>
        <KpiCard wide={wide} label="Всего обращений" value={k.total} sub={`проблем ${k.problems} · Kaizen ${k.kaizenCount}`} I={FileText} />
        <KpiCard wide={wide} label="Выполнено" value={k.donePct} sub={`${k.done} из ${k.total}`} I={CheckCircle2} tone="ok" />
        <KpiCard wide={wide} label="Просрочено" value={k.overduePct} sub={`просроченных: ${k.overdue}`} I={AlertTriangle} tone="pink" />
        <KpiCard wide={wide} label="Удовлетворённость" value={satText(k)} sub={`оценок: ${k.ratedCount}`} I={Star} tone="amber" />
      </div>
      <div className={cx('grid gap-6', wide ? 'grid-cols-2' : 'grid-cols-1')}>
        <div><SectionTitle right={<button type="button" onClick={() => go('requests')} className="fs-15 font-bold text-brand">Все заявки</button>}>Требуют решения · {incoming.length}</SectionTitle><div className="space-y-3">{incoming.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} show="author" />)}{!incoming.length && <Empty text="Новых обращений нет" />}</div></div>
        <div>
          <SectionTitle right={<button type="button" onClick={() => go('control')} className="fs-15 font-bold text-brand">Контроль</button>}>Ждут проверки · {check.length}</SectionTitle>
          <div className="space-y-3">{check.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}{!check.length && <Empty text="Отчётов на проверке нет" />}</div>
          <SectionTitle className="mt-6">Последние действия</SectionTitle>
          <Card pad={false}>{log.map((h, i) => <button key={i} type="button" onClick={() => open(h.id)} className="flex w-full gap-3 border-b border-hair px-5 py-3 text-left last:border-b-0 hover:bg-page"><span className="w-12 shrink-0 fs-15 font-bold">{fmtTime(h.t)}</span><span className="min-w-0 flex-1"><span className="block truncate fs-15">{h.action}</span><span className="fs-13 text-muted">{h.id} · {h.role}, {h.actor}</span></span></button>)}</Card>
        </div>
      </div>
    </div>
  );
}

function TicketsTable({ items, people, now, onOpen, filters, kaizen, initialFilter }) {
  const [f, setF] = useState(initialFilter || 'Все');
  const [q, setQ] = useState('');
  const flt = filters.find((x) => x.label === f) || filters[0];
  const rows = items.filter(flt.test).filter((t) => !q || `${t.id} ${t.title} ${t.location}`.toLowerCase().includes(q.toLowerCase())).sort(byNew);
  return (
    <div className="space-y-4">
      <Card>
        <div className="max-w-sm"><SearchBox value={q} onChange={setQ} /></div>
        <div className="no-scrollbar mt-4 overflow-x-auto pb-1"><Chips items={filters.map((x) => ({ label: x.label, count: items.filter(x.test).length }))} value={f} onChange={setF} /></div>
      </Card>
      <Card pad={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="bg-page fs-13 text-muted"><tr>{['№', 'Наименование', kaizen ? 'Ожидаемый эффект' : 'Категория и место', 'Приоритет', 'Исполнитель', 'Срок', 'Статус'].map((h) => <th key={h} className="whitespace-nowrap px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((t) => {
                const asg = people.find((p) => p.id === t.assigneeId);
                const od = isOverdue(t, now);
                return (
                  <tr key={t.id} onClick={() => onOpen(t.id)} className="cursor-pointer border-t border-hair align-top hover:bg-page">
                    <td className="whitespace-nowrap px-4 py-3.5 fs-15 font-bold text-muted">{t.id}</td>
                    <td className="px-4 py-3.5" style={{ minWidth: 220 }}><div className="fs-15 font-bold">{t.title}</div><div className="fs-13 text-muted">{(people.find((p) => p.id === t.authorId) || {}).name} · {fmtDate(t.createdAt)}</div></td>
                    <td className="px-4 py-3.5 fs-13 text-muted" style={{ minWidth: 180 }}>{kaizen ? <span className="line-clamp-2">{t.effect}</span> : <><div className="text-ink">{t.category}</div><div>{t.location}</div></>}</td>
                    <td className={cx('whitespace-nowrap px-4 py-3.5 fs-15 font-bold', PRIORITY_CLASS[t.priority])}>{t.priority || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 fs-15">{asg ? asg.name : <span className="text-muted">не назначен</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 fs-15">{t.deadline ? <span className={od ? 'font-bold text-pink' : ''}>{fmtDate(t.deadline)}</span> : '—'}{od && <div className="fs-13 font-bold text-pink">просрочено</div>}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={t.status} small />{t.status === 'На проверке' && t.after && <div className="mt-1 inline-flex items-center gap-1 fs-13 font-semibold text-orange-700"><Camera size={13} />фотоотчёт</div>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <div className="p-6"><Empty text="Нет обращений с таким фильтром" /></div>}
        </div>
      </Card>
    </div>
  );
}

function StaffPage({ db, now, me, onAdd, onUpdate, wide }) {
  const [form, setForm] = useState({ name: '', position: '', login: '', role: 'staff' });
  const [msg, setMsg] = useState('');
  const staff = db.people.filter((p) => p.role === 'staff');
  const add = () => {
    if (form.name.trim().length < 3 || form.position.trim().length < 3) return setMsg('Укажите ФИО и должность.');
    if (!/^\d{4}$/.test(form.login.trim())) return setMsg('Табельный номер — 4 цифры.');
    const r = onAdd({ ...form, name: form.name.trim(), position: form.position.trim(), login: form.login.trim() });
    if (r) return setMsg(r);
    setForm({ name: '', position: '', login: '', role: 'staff' });
    return setMsg('Учётная запись создана. Начальный PIN: 0000.');
  };
  return (
    <div className="space-y-8">
      <div>
        <SectionTitle>Исполнители и загрузка</SectionTitle>
        <div className={cx('grid gap-4', wide ? 'grid-cols-3' : 'grid-cols-1')}>
          {staff.map((s) => {
            const mine = db.tickets.filter((t) => t.assigneeId === s.id);
            const act = mine.filter((t) => !FINAL.includes(t.status));
            const od = mine.filter((t) => isOverdue(t, now)).length;
            const rated = mine.filter((t) => t.rating);
            const load = Math.min(100, act.length * 25);
            return (
              <Card key={s.id} className={s.active ? '' : 'opacity-60'}>
                <div className="flex items-center gap-3"><Avatar person={s} size={44} /><div className="min-w-0 flex-1"><div className="fs-17 font-bold">{s.name}</div><div className="truncate fs-13 text-muted">{s.position}</div></div></div>
                <div className="mt-4 flex justify-between fs-15"><span className="text-muted">Загрузка</span><span className="font-bold">{act.length} активн.</span></div>
                <div className="mt-1.5 h-2.5 rounded-full bg-page"><div className={cx('h-2.5 rounded-full', load >= 75 ? 'bg-pink-600' : load >= 50 ? 'bg-amber-500' : 'bg-brand')} style={{ width: `${Math.max(load, 4)}%` }} /></div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-page py-2"><div className="fs-17 font-bold">{mine.filter((t) => DONE.includes(t.status)).length}</div><div className="fs-13 text-muted">выполнено</div></div>
                  <div className={cx('rounded-xl py-2', od ? 'bg-pink-soft text-pink' : 'bg-page')}><div className="fs-17 font-bold">{od}</div><div className="fs-13">просрочено</div></div>
                  <div className="rounded-xl bg-page py-2"><div className="fs-17 font-bold">{rated.length ? (rated.reduce((a, t) => a + t.rating, 0) / rated.length).toFixed(1).replace('.', ',') : '—'}</div><div className="fs-13 text-muted">ср. оценка</div></div>
                </div>
                {act.length > 0 && <ul className="m-0 mt-3 list-none space-y-1 p-0">{act.map((t) => <li key={t.id} className="flex gap-2 fs-13"><span className="shrink-0 whitespace-nowrap font-bold text-muted">{t.id}</span><span className="truncate">{t.title}</span></li>)}</ul>}
              </Card>
            );
          })}
        </div>
      </div>
      <div>
        <SectionTitle right={<span className="fs-15 text-muted">всего: {db.people.length} · сохраняются в общей базе</span>}>Учётные записи и права доступа</SectionTitle>
        <Card pad={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-page fs-13 text-muted"><tr>{['Сотрудник', 'Таб. №', 'Создана', 'Роль', 'Доступ', 'PIN'].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
              <tbody>
                {db.people.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map((p) => {
                  const self = p.id === me.id;
                  return (
                    <tr key={p.id} className="border-t border-hair">
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar person={p} size={34} /><div><div className="fs-15 font-bold">{p.name}{self && <span className="ml-1 fs-13 font-semibold text-muted">(вы)</span>}</div><div className="fs-13 text-muted">{p.position}</div></div></div></td>
                      <td className="px-4 py-3 fs-15">{p.login}</td>
                      <td className="whitespace-nowrap px-4 py-3 fs-13 text-muted">{p.createdAt ? <>{fmtDate(p.createdAt)}{now - p.createdAt < 72 * H && <span className="ml-1.5 rounded-md bg-brand-soft px-1.5 py-0.5 font-bold text-brand">новая</span>}</> : ['u1', 'u2', 'a1', 's1', 's2', 's3'].includes(p.id) ? 'демо' : '—'}</td>
                      <td className="px-4 py-3"><select aria-label={`Роль ${p.name}`} className="fp-input" style={{ minWidth: 170 }} disabled={self} value={p.role} onChange={(e) => onUpdate(p.id, { role: e.target.value })}>{Object.keys(ROLE_LABEL).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></td>
                      <td className="px-4 py-3"><button type="button" disabled={self} onClick={() => onUpdate(p.id, { active: !p.active })} className={cx('rounded-lg px-3 py-1.5 fs-13 font-bold', p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-pink-soft text-pink')}>{p.active ? 'Активен' : 'Отключён'}</button></td>
                      <td className="px-4 py-3"><button type="button" disabled={self} onClick={() => onUpdate(p.id, { pin: '0000' }, `PIN ${p.name} сброшен на 0000`)} className="whitespace-nowrap rounded-lg px-3 py-1.5 fs-13 font-bold btn-line">Сбросить на 0000</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <div>
        <SectionTitle>Создать учётную запись</SectionTitle>
        <Card>
          <div className={cx('grid gap-3', wide ? 'grid-cols-4' : 'grid-cols-2')}>
            <Field label="ФИО"><input className="fp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Бауыржан Н." /></Field>
            <Field label="Должность"><input className="fp-input" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="Электрик склада" /></Field>
            <Field label="Табельный номер"><input className="fp-input" inputMode="numeric" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} placeholder="2004" /></Field>
            <Field label="Роль"><select className="fp-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{Object.keys(ROLE_LABEL).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></Field>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3"><Btn onClick={add}><Plus size={18} />Создать</Btn>{msg && <span className="fs-15 font-semibold text-muted">{msg}</span>}</div>
        </Card>
      </div>
    </div>
  );
}

function FeedbackPage({ db, now, open, wide }) {
  const rated = db.tickets.filter((t) => t.rating).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  const k = computeKpi(db.tickets, now);
  const returned = db.tickets.filter((t) => t.reopenCount > 0 || t.status === 'Возвращена на доработку');
  return (
    <div className={cx('grid gap-6', wide ? 'grid-cols-3' : 'grid-cols-1')}>
      <div className="space-y-4">
        <Card className="bg-navy text-white">
          <div className="fs-15 text-soft">Средняя оценка</div>
          <div className="mt-1 fs-34 font-extrabold">{satText(k)}</div>
          <div className="mt-2"><Stars value={Math.round(k.sat || 0)} size={22} /></div>
          <div className="mt-2 fs-13 text-soft">по {k.ratedCount} подтверждённым результатам</div>
        </Card>
        <Card><h3 className="mb-3 fs-17 font-bold">Распределение оценок</h3><BarList rows={[5, 4, 3, 2, 1].map((r) => ({ k: `${r} — ${RATING_TEXT[r]}`, v: rated.filter((t) => t.rating === r).length, c: r >= 4 ? 'bg-emerald-600' : r === 3 ? 'bg-amber-500' : 'bg-pink-600' }))} /></Card>
        <Card><h3 className="mb-1 fs-17 font-bold">Повторные обращения</h3><div className="fs-28 font-bold">{k.repeatPct}</div><p className="fs-13 text-muted">{k.reopened} из {k.everDone} выполненных возвращались пользователями</p></Card>
      </div>
      <div className={cx('space-y-6', wide && 'col-span-2')}>
        <div>
          <SectionTitle>Оценки и комментарии</SectionTitle>
          <div className="space-y-3">
            {rated.map((t) => (
              <button key={t.id} type="button" onClick={() => open(t.id)} className="block w-full rounded-2xl bg-white p-5 text-left shadow-card hover:shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={t.rating} size={18} /><span className="fs-13 text-muted">{t.id} · {fmtDate(t.completedAt)}</span></div>
                <div className="mt-2 fs-17 font-bold">{t.title}</div>
                {t.feedback && <p className="mt-1 fs-15 text-ink">«{t.feedback}» — {(db.people.find((p) => p.id === t.authorId) || {}).name}</p>}
              </button>
            ))}
            {!rated.length && <Empty text="Оценок пока нет" />}
          </div>
        </div>
        <div><SectionTitle>Возвращались на доработку</SectionTitle><div className="space-y-3">{returned.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}{!returned.length && <Empty text="Возвратов не было" />}</div></div>
      </div>
    </div>
  );
}

function Analytics({ db, now, wide }) {
  const [period, setPeriod] = useState('Всё время');
  const PERIODS = { '7 дней': 7, '30 дней': 30, 'Всё время': null };
  const days = PERIODS[period];
  const tickets = days ? db.tickets.filter((t) => t.createdAt >= now - days * 24 * H) : db.tickets;
  const k = computeKpi(tickets, now);
  const catRows = KAIZEN_CATS.map((c) => ({ k: c, v: tickets.filter((t) => t.category === c).length })).filter((r) => r.v > 0).sort((a, b) => b.v - a.v);
  const parts = [
    { k: 'Новые и на рассмотрении', v: k.pending, c: '#7FB2F0' },
    { k: 'В работе (в срок)', v: k.inWorkOnTime, c: '#0062E3' },
    { k: 'Просрочено', v: k.overdue, c: '#E70866' },
    { k: 'Выполнено / внедрено', v: k.done, c: '#05203C' },
    { k: 'Отклонено', v: k.rejected, c: '#C1C7CF' },
  ];
  const ins = managerInsights(tickets, db.people, now);
  const g = wide ? 'grid-cols-4' : 'grid-cols-2';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3"><span className="fs-15 font-bold">Период расчёта:</span><Chips items={Object.keys(PERIODS).map((p) => ({ label: p, count: (PERIODS[p] ? db.tickets.filter((t) => t.createdAt >= now - PERIODS[p] * 24 * H) : db.tickets).length }))} value={period} onChange={setPeriod} /></div>
      <div className={cx('grid gap-4', g)}>
        <KpiCard wide={wide} label="Поступившие проблемы" value={k.problems} sub="число зарегистрированных проблем" I={AlertTriangle} />
        <KpiCard wide={wide} label="Kaizen-предложения" value={k.kaizenCount} sub="число инициатив" I={Lightbulb} />
        <KpiCard wide={wide} label="Доля выполненных" value={k.donePct} sub={`выполненные / поступившие: ${k.done} из ${k.total}`} I={CheckCircle2} tone="ok" />
        <KpiCard wide={wide} label="В работе (в срок)" value={k.inWorkPct} sub={`в работе без просрочки: ${k.inWorkOnTime}`} I={Wrench} />
        <KpiCard wide={wide} label="Доля просроченных" value={k.overduePct} sub={`просроченные / все: ${k.overdue} из ${k.total}`} I={AlertTriangle} tone="pink" />
        <KpiCard wide={wide} label="Доля внедрённых предложений" value={k.kzPct} sub={`${k.kzImpl} из ${k.kaizenCount} инициатив`} I={Lightbulb} tone="ok" />
        <KpiCard wide={wide} label="Среднее время реакции" value={fmtDur(k.react)} sub="от регистрации до принятия в работу" I={Clock} tone="amber" />
        <KpiCard wide={wide} label="Среднее время исполнения" value={fmtDur(k.exec)} sub="от принятия до направления отчёта" I={Clock} />
        <KpiCard wide={wide} label="Удовлетворённость" value={satText(k)} sub={`средняя оценка, оценок: ${k.ratedCount}`} I={Star} tone="amber" />
        <KpiCard wide={wide} label="Доля повторных обращений" value={k.repeatPct} sub={`повторно открытые / выполненные: ${k.reopened} из ${k.everDone}`} I={RotateCcw} tone="pink" />
        <KpiCard wide={wide} label="Организационный эффект" value={`${k.effectHours} ч/мес`} sub="подтверждённая экономия времени от Kaizen" I={BarChart3} tone="navy" />
        <KpiCard wide={wide} label="Ожидают решения" value={k.pending + k.onCheck} sub={`рассмотрение ${k.pending} · проверка ${k.onCheck}`} I={Bell} />
      </div>
      <div className={cx('grid gap-4', wide ? 'grid-cols-3' : 'grid-cols-1')}>
        <Card><h3 className="mb-4 fs-17 font-bold">Распределение по статусам</h3><Donut parts={parts} /></Card>
        <Card><h3 className="mb-4 fs-17 font-bold">По категориям склада</h3><BarList rows={catRows} /></Card>
        <Card><h3 className="mb-4 fs-17 font-bold">Динамика поступления, 14 дней</h3><Trend tickets={db.tickets} now={now} /></Card>
      </div>
      <div>
        <SectionTitle>Выводы для руководителя</SectionTitle>
        <div className={cx('grid gap-3', wide ? 'grid-cols-2' : 'grid-cols-1')}>
          {ins.map((x, i) => <div key={i} className={cx('rounded-2xl p-5 fs-15', x.tone === 'pink' ? 'bg-pink-soft text-ink' : x.tone === 'ok' ? 'bg-emerald-50 text-ink' : x.tone === 'navy' ? 'bg-navy text-white' : 'bg-brand-soft text-ink')}>{x.text}</div>)}
        </div>
        <p className="mt-3 fs-13 text-muted">Расчёт по формулам раздела 14 методички; при нулевом знаменателе показывается «нет данных». Просроченность считается по сроку, отдельно от статуса.</p>
      </div>
      {tickets.length === 0 && <Empty text="За выбранный период обращений нет" />}
    </div>
  );
}

function AuditLog({ db, open }) {
  const [q, setQ] = useState('');
  const [roleF, setRoleF] = useState('Все');
  const all = db.tickets.flatMap((t) => t.history.map((h) => ({ ...h, id: t.id, title: t.title }))).sort((a, b) => b.t - a.t);
  const rows = all.filter((r) => roleF === 'Все' || r.role === roleF).filter((r) => !q || `${r.action} ${r.id} ${r.actor}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <Card>
        <div className="max-w-sm"><SearchBox value={q} onChange={setQ} placeholder="Поиск по журналу" /></div>
        <div className="no-scrollbar mt-4 overflow-x-auto pb-1"><Chips items={['Все', 'Пользователь', 'Администратор', 'Персонал'].map((r) => ({ label: r, count: r === 'Все' ? all.length : all.filter((x) => x.role === r).length }))} value={roleF} onChange={setRoleF} /></div>
      </Card>
      <Card pad={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="bg-page fs-13 text-muted"><tr>{['Время', 'Роль', 'Сотрудник', '№', 'Действие'].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} onClick={() => open(r.id)} className="cursor-pointer border-t border-hair align-top hover:bg-page">
                  <td className="whitespace-nowrap px-4 py-3 fs-15 font-bold tabular-nums">{fmtDate(r.t)}</td>
                  <td className="px-4 py-3"><span className={cx('rounded-md px-2 py-0.5 fs-13 font-bold', r.role === 'Администратор' ? 'bg-brand-soft text-brand' : r.role === 'Персонал' ? 'bg-amber-50 text-amber-800' : 'bg-page text-muted')}>{r.role}</span></td>
                  <td className="whitespace-nowrap px-4 py-3 fs-15">{r.actor}</td>
                  <td className="whitespace-nowrap px-4 py-3 fs-15 font-bold text-muted">{r.id}</td>
                  <td className="px-4 py-3 fs-15" style={{ minWidth: 260 }}>{r.action}<div className="fs-13 text-muted">{r.title}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function DesktopUserHome({ me, db, now, go, open }) {
  const mine = db.tickets.filter((t) => t.authorId === me.id);
  const waiting = mine.filter((t) => ['Выполнена', 'Внедрено'].includes(t.status));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button type="button" onClick={() => go('new', { newType: 'problem' })} className="flex items-center gap-4 rounded-2xl bg-white p-5 text-left shadow-card hover:shadow-lg"><span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-white"><AlertTriangle size={28} /></span><span><span className="block fs-22 font-bold">Сообщить о проблеме</span><span className="fs-15 text-muted">Неисправность, сбой, угроза безопасности</span></span></button>
        <button type="button" onClick={() => go('new', { newType: 'kaizen' })} className="flex items-center gap-4 rounded-2xl bg-white p-5 text-left shadow-card hover:shadow-lg"><span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Lightbulb size={28} /></span><span><span className="block fs-22 font-bold">Предложить Kaizen-улучшение</span><span className="fs-15 text-muted">Как работать быстрее и с меньшими потерями</span></span></button>
      </div>
      {waiting.length > 0 && <div><SectionTitle>Ждут вашей оценки</SectionTitle><div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{waiting.map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}</div></div>}
      <div><SectionTitle>Последние обращения</SectionTitle><div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{mine.slice().sort(byNew).slice(0, 4).map((t) => <TicketCard key={t.id} t={t} people={db.people} now={now} onOpen={open} />)}</div></div>
    </div>
  );
}

const DESKTOP_MENU = {
  admin: [
    { k: 'overview', l: 'Главная панель', I: Package, sub: 'Общая информация по хабу' },
    { k: 'requests', l: 'Управление заявками', I: AlertTriangle, sub: 'Регистрация и обработка проблем' },
    { k: 'kaizen', l: 'Kaizen-предложения', I: Lightbulb, sub: 'Рассмотрение и согласование инициатив' },
    { k: 'staff', l: 'Управление персоналом', I: User, sub: 'Исполнители, учётные записи и права доступа' },
    { k: 'control', l: 'Контроль исполнения', I: Clock, sub: 'Мониторинг сроков и статусов' },
    { k: 'feedback', l: 'Обратная связь', I: Star, sub: 'Оценки и комментарии пользователей' },
    { k: 'analytics', l: 'Аналитика KPI', I: BarChart3, sub: 'Визуализация ключевых показателей' },
    { k: 'log', l: 'История операций', I: History, sub: 'Хронология всех действий в системе' },
    { k: 'notifs', l: 'Уведомления', I: Bell, sub: 'События по вашим заявкам' },
    { k: 'profile', l: 'Профиль', I: Shield, sub: 'Учётная запись и права' },
  ],
  user: [
    { k: 'home', l: 'Главная', I: Package, sub: 'Личный кабинет' },
    { k: 'mine', l: 'Мои обращения', I: FileText, sub: 'Статусы ваших заявок и инициатив' },
    { k: 'new', l: 'Новое обращение', I: Plus, sub: 'Проблема или Kaizen-улучшение' },
    { k: 'notifs', l: 'Уведомления', I: Bell, sub: 'События по вашим заявкам' },
    { k: 'profile', l: 'Профиль', I: User, sub: 'Учётная запись и права' },
  ],
  staff: [
    { k: 'tasks', l: 'Мои задачи', I: Wrench, sub: 'Кабинет исполнителя' },
    { k: 'notifs', l: 'Уведомления', I: Bell, sub: 'Назначения и замечания' },
    { k: 'profile', l: 'Профиль', I: User, sub: 'Учётная запись и права' },
  ],
};

function AdminGate({ gate, auth, mobile }) {
  const [pin, setPin] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const b = gate.binding;
  const isPhoneKind = gate.kind === 'phone';
  const what = isPhoneKind ? 'телефон' : 'компьютер';
  const submit = (e) => { e.preventDefault(); setErr((b ? auth.rebind(code.trim(), pin.trim()) : auth.bindFirst(pin.trim())) || ''); };
  const inCls = cx('fp-input', mobile && 'on-navy');
  const body = (
    <>
      <div className={cx('flex items-center gap-2 fs-15 font-bold', mobile ? 'text-soft' : 'text-brand')}><Shield size={18} />{isPhoneKind ? 'Мобильный кабинет администратора' : 'Рабочее место администратора'}</div>
      {!gate.deviceOk ? (
        <p className="mt-3 fs-15 text-pink">Этот браузер не сохраняет данные (возможно, включён приватный режим), поэтому его нельзя привязать. Откройте страницу в обычном окне браузера.</p>
      ) : !gate.canBind ? (
        <>
          <h2 className="mt-2 fs-28 font-bold">Вход администратора закрыт на этом устройстве</h2>
          <p className={cx('mt-2 fs-15', mobile ? 'text-soft' : 'text-ink')}>{isPhoneKind ? 'Мобильный кабинет администратора открывается на привязанном телефоне или в режиме телефона на привязанном компьютере.' : 'Админ-панель открывается только на привязанном компьютере.'}</p>
        </>
      ) : b ? (
        <>
          <h2 className="mt-2 fs-28 font-bold">Этот {what} не привязан</h2>
          <p className={cx('mt-2 fs-15', mobile ? 'text-white' : 'text-ink')}>Кабинет администратора привязан к другому устройству: <b>{b.label}</b>, с {fmtDate(b.boundAt)}.</p>
          <p className={cx('mt-1 fs-15', mobile ? 'text-soft' : 'text-muted')}>Если это ваш новый {what} или браузер, перенесите привязку кодом восстановления {isPhoneKind ? 'телефона' : 'компьютера'}.</p>
        </>
      ) : (
        <>
          <h2 className="mt-2 fs-28 font-bold">Привяжите этот {what}</h2>
          <p className={cx('mt-2 fs-15', mobile ? 'text-white' : 'text-ink')}>{isPhoneKind ? 'Мобильный кабинет администратора ещё не привязан. После привязки вход администратора в приложении будет работать только на этом телефоне.' : `Админ-панель ещё ни к чему не привязана. После привязки вход администратора будет работать только здесь (${deviceLabel()}).`}</p>
        </>
      )}
      {gate.deviceOk && gate.canBind && (
        <form onSubmit={submit} noValidate className="mt-5 space-y-2.5">
          {b && <input aria-label="Код восстановления" className={inCls} inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Код восстановления (6 цифр)" />}
          <input aria-label="PIN администратора" type="password" inputMode="numeric" className={inCls} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN-код администратора" />
          {err && <div className="fs-15 font-semibold text-pink">{err}</div>}
          <Btn type="submit" full>{isPhoneKind ? <Smartphone size={18} /> : <Monitor size={18} />}{b ? 'Перенести привязку сюда' : `Привязать этот ${what}`}</Btn>
        </form>
      )}
      <button type="button" onClick={auth.logout} className={cx('mt-4 w-full text-center fs-15 font-bold', mobile ? 'text-white' : 'text-brand')}>Выйти и войти под другой учётной записью</button>
    </>
  );
  if (mobile) return <div className="min-h-full bg-navy px-5 pb-8 pt-6 text-white"><Logo /><div className="mt-8">{body}</div></div>;
  return (
    <div className="flex h-full overflow-y-auto bg-page">
      <div className="hidden w-5/12 flex-col justify-between bg-navy p-10 text-white md:flex">
        <Logo />
        <div>
          <h1 className="fs-34 font-extrabold">Админ-панель привязана к одному компьютеру</h1>
          <p className="mt-3 fs-17 text-soft">Управление заявками, персоналом и KPI открывается только на рабочем месте администратора. Мобильный кабинет администратора работает на одном привязанном телефоне.</p>
        </div>
        <p className="fs-13 text-soft">Вход: {gate.person.name} · {ROLE_LABEL.admin}</p>
      </div>
      <div className="flex flex-1 items-center justify-center p-8"><Card className="w-full max-w-md">{body}</Card></div>
    </div>
  );
}

function DesktopApp({ me, db, now, nav, setNav, actions, onCreate, auth, notice, wide, gate }) {
  const myNotifs = me ? db.notifs.filter((n) => n.to === me.id).sort((a, b) => b.t - a.t) : [];
  const unread = myNotifs.filter((n) => !n.read).length;
  const visible = !me ? [] : me.role === 'admin' ? db.tickets : me.role === 'staff' ? db.tickets.filter((t) => t.assigneeId === me.id) : db.tickets.filter((t) => t.authorId === me.id);
  const sel = nav.selId && visible.find((t) => t.id === nav.selId);
  const go = (screen, extra = {}) => setNav({ screen, selId: null, filter: null, ...extra });
  const open = (id, notifId) => { if (notifId) auth.readOne(notifId); setNav({ selId: id }); };

  if (gate) return <AdminGate gate={gate} auth={auth} />;
  if (!me) {
    return (
      <div className="flex h-full overflow-y-auto bg-page">
        <div className="hidden w-5/12 flex-col justify-between bg-navy p-10 text-white md:flex">
          <Logo />
          <div>
            <h1 className="fs-34 font-extrabold">Компьютерная программа администратора</h1>
            <p className="mt-3 fs-17 text-soft">Классификация обращений, назначение исполнителей, контроль сроков, рассмотрение Kaizen-инициатив и аналитика KPI — в единой информационной среде с мобильным приложением.</p>
          </div>
          <p className="fs-13 text-soft">Логистический хаб и складской комплекс · Алматы</p>
        </div>
        <div className="flex flex-1 items-center justify-center p-8"><Card className="w-full max-w-md"><h2 className="mb-4 fs-28 font-bold">Вход в систему</h2><AuthPanel showDemo people={db.people} onLogin={auth.login} onRegister={auth.register} notice={notice} saved={auth.saved} onQuick={auth.quickLogin} onForget={auth.forget} /></Card></div>
      </div>
    );
  }

  const menu = DESKTOP_MENU[me.role];
  const cur = menu.find((m) => m.k === nav.screen) || menu[0];
  const s = cur.k;
  let content;
  const card = { people: db.people, now, onOpen: open };
  if (me.role === 'admin') {
    if (s === 'overview') content = <AdminOverview db={db} now={now} open={open} go={go} wide={wide} />;
    else if (s === 'requests') content = <TicketsTable key={`r-${nav.filter}`} {...card} items={db.tickets.filter((t) => t.type === 'problem')} filters={adminFilters(now)} initialFilter={nav.filter} />;
    else if (s === 'kaizen') content = <TicketsTable key={`k-${nav.filter}`} {...card} kaizen items={db.tickets.filter((t) => t.type === 'kaizen')} filters={kaizenFilters(now)} initialFilter={nav.filter} />;
    else if (s === 'staff') content = <StaffPage db={db} now={now} me={me} onAdd={auth.addAccount} onUpdate={auth.updatePerson} wide={wide} />;
    else if (s === 'control') content = <ControlBody db={db} now={now} open={open} wide={wide} />;
    else if (s === 'feedback') content = <FeedbackPage db={db} now={now} open={open} wide={wide} />;
    else if (s === 'analytics') content = <Analytics db={db} now={now} wide={wide} />;
    else if (s === 'log') content = <AuditLog db={db} open={open} />;
  } else if (me.role === 'user') {
    if (s === 'home') content = <DesktopUserHome me={me} db={db} now={now} go={go} open={open} />;
    else if (s === 'mine') content = <Browser key={`m-${nav.filter}`} {...card} heading="Ваши обращения" filters={userFilters(now)} initialFilter={nav.filter} items={visible} grid={wide} />;
    else if (s === 'new') content = <NewTicketForm key={nav.newType} type={nav.newType || 'problem'} setType={(k) => setNav({ newType: k })} onSubmit={(f) => { const id = onCreate(me, f); setNav({ screen: 'mine', selId: id, filter: null }); }} onCancel={() => go('home')} />;
  } else if (s === 'tasks') content = <Browser key={`t-${nav.filter}`} {...card} heading="Назначенные задачи" filters={staffFilters(now)} initialFilter={nav.filter} items={visible} grid={wide} />;
  if (s === 'notifs') content = <div className="max-w-3xl"><Notifications list={myNotifs} onOpen={open} onReadAll={auth.readAll} now={now} /></div>;
  if (s === 'profile') content = <div className="max-w-xl"><ProfileBody me={me} onLogout={auth.logout} onReset={auth.reset} adminDevice={auth.adminDevice} onChangePin={auth.changePin} /></div>;

  return (
    <div className="relative flex h-full overflow-hidden bg-page">
      <aside className={cx('flex shrink-0 flex-col bg-navy text-white', wide ? 'w-64' : 'w-60')}>
        <div className="px-5 pb-4 pt-6"><Logo size="sm" /><div className="mt-1 fs-13 text-soft">{me.role === 'admin' ? 'Админ-панель хаба' : 'Kaizen-система'}</div></div>
        <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3">
          {menu.map((m) => (
            <button key={m.k} type="button" onClick={() => go(m.k, m.k === 'new' ? { newType: 'problem' } : {})} className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left fs-15 font-semibold transition', s === m.k ? 'bg-brand text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white')}>
              <m.I size={19} className="shrink-0" /><span className="min-w-0 flex-1 leading-tight">{m.l}</span>
              {m.k === 'notifs' && unread > 0 && <span className="rounded-full bg-pink-600 px-1.5 text-xs font-bold text-white">{unread}</span>}
              {m.k === 'control' && db.tickets.some((t) => t.status === 'На проверке' || isOverdue(t, now)) && <span className="rounded-full bg-amber-500 px-1.5 text-xs font-bold text-navy">{db.tickets.filter((t) => t.status === 'На проверке' || isOverdue(t, now)).length}</span>}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3 border-t border-white/10 p-4"><Avatar person={me} size={38} /><div className="min-w-0 flex-1"><div className="truncate fs-15 font-bold">{me.name}</div><div className="truncate fs-13 text-soft">{ROLE_LABEL[me.role]}</div></div><button type="button" onClick={auth.logout} aria-label="Выйти" title="Выйти" className="rounded-full p-1.5 hover:bg-white/10"><ArrowRight size={18} /></button></div>
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="bg-navy px-8 pb-7 pt-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div><div className="fs-15 text-soft">{cur.sub}</div><h1 className="mt-1 fs-34 font-extrabold">{cur.l}</h1></div>
            <div className="flex items-center gap-2"><span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 fs-13 font-semibold xl:inline-flex"><span className="h-2 w-2 rounded-full bg-emerald-400" />Единая база · данные общие с мобильным приложением</span><BellBtn count={unread} onClick={() => go('notifs')} /></div>
          </div>
        </div>
        <div className="px-8 py-7">{content}</div>
      </main>
      {sel && (
        <div className="absolute inset-0 z-20 flex justify-end bg-black/40" onClick={() => setNav({ selId: null })}>
          <div className="h-full w-full max-w-xl overflow-y-auto bg-detail px-6 pb-10 pt-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex justify-end"><button type="button" onClick={() => setNav({ selId: null })} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 fs-15 font-bold text-ink hover:bg-white"><XCircle size={18} />Закрыть</button></div>
            <TicketDetail t={sel} me={me} people={db.people} now={now} actions={actions} />
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   Подсказка сценария защиты (раздел 18 методички)
   ========================================================================= */
const GUIDE = {
  problem: [
    ['user', 'Пользователь', 'Создаёт заявку в мобильном приложении: «Проблема»'],
    ['admin', 'Администратор', 'ПК → «Управление заявками»: взять на рассмотрение, назначить исполнителя и срок'],
    ['staff', 'Персонал', 'Телефон → «Задачи»: принять в работу'],
    ['user', 'Пользователь', 'Получает уведомление о принятии'],
    ['staff', 'Персонал', 'Фото «До/После» + отчёт → «На проверку администратору»'],
    ['admin', 'Администратор', '«Контроль исполнения»: подтвердить или вернуть на доработку'],
    ['user', 'Пользователь', 'Получает уведомление о выполнении'],
    ['user', 'Пользователь', 'Оценка 1–5 и закрытие либо возврат на доработку'],
  ],
  kaizen: [
    ['user', 'Пользователь', 'Подаёт предложение с телефона: «Kaizen»'],
    ['admin', 'Администратор', 'ПК → «Kaizen-предложения»: взять на рассмотрение'],
    ['admin', 'Администратор', 'Оценивает ожидаемый эффект и целесообразность'],
    ['admin', 'Администратор', '«Одобрить и назначить» (или «Отклонить» с причиной)'],
    ['staff', 'Персонал', 'Принимает задачу на телефоне'],
    ['staff', 'Персонал', 'Отчёт о внедрении с фото'],
    ['admin', 'Администратор', 'Подтверждает внедрение и фактический эффект'],
    ['user', 'Пользователь', 'Уведомление и обратная связь (оценка)'],
  ],
};
function DemoGuide({ role }) {
  const [tab, setTab] = useState('problem');
  return (
    <Card className="w-full max-w-sm">
      <h3 className="fs-17 font-bold">Сценарий защиты</h3>
      <p className="mt-1 fs-13 text-muted">Меняйте роль и режим устройства в верхней панели. Дополнительно покажите возврат на доработку, мотивированный отказ и KPI.</p>
      <div className="mt-3"><TextTabs tabs={[{ k: 'problem', l: 'Проблема' }, { k: 'kaizen', l: 'Kaizen' }]} value={tab} onChange={setTab} /></div>
      <ol className="m-0 mt-3 list-none space-y-1.5 p-0">
        {GUIDE[tab].map(([r, l, s], i) => (
          <li key={i} className={cx('flex gap-3 rounded-xl p-2.5', r === role && 'bg-brand-soft')}>
            <span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded-full fs-13 font-bold', r === role ? 'bg-brand text-white' : 'bg-page text-muted')}>{i + 1}</span>
            <span className="fs-13"><span className="font-bold">{l}:</span> {s}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/* =========================================================================
   Приложение: единая база + демо-панель
   ========================================================================= */
const defaultScreen = (role, device) => (role === 'user' ? 'home' : role === 'staff' ? 'tasks' : device === 'mobile' ? 'home' : 'overview');

function SyncBadge({ sync, onClick }) {
  const map = {
    cloud: ['bg-emerald-400', 'Общая облачная база · телефон и ПК синхронно', 'База'],
    local: ['bg-amber-400', 'Локальный режим · только этот браузер', 'Локально'],
    error: ['bg-pink-500', 'Нет связи с общей базой', 'Нет связи'],
    connecting: ['bg-gray-400', 'Подключение…', '…'],
    slow: ['bg-amber-400', 'Подключение…', '…'],
  };
  const [c, l, sh] = map[sync] || map.connecting;
  return (
    <button type="button" onClick={onClick} title={`${l}. Нажмите, чтобы обновить данные`} aria-label={`${l}. Обновить данные`} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 fs-13 font-semibold text-white hover:bg-white/20">
      <span className={cx('h-2 w-2 rounded-full', c)} /><span className="md:hidden">{sh}</span><span className="hidden md:inline">{l}</span>
    </button>
  );
}

const COL = { tickets: 'fp_tickets', people: 'fp_people', notifs: 'fp_notifs', meta: 'fp_meta' };

/* ---------- привязка админ-панели к конкретному компьютеру ---------- */
const DEVICE_KEY = 'flowpulse-device-id';
const getDeviceId = () => {
  try {
    let id = window.localStorage.getItem(DEVICE_KEY);
    if (!id) { id = `dev-${rid()}${rid()}`; window.localStorage.setItem(DEVICE_KEY, id); }
    return window.localStorage.getItem(DEVICE_KEY) === id ? id : null;
  } catch (e) { return null; }
};
const detectPhone = () => {
  try {
    const ua = (window.navigator && window.navigator.userAgent) || '';
    const small = Math.min(window.screen.width, window.screen.height) < 600;
    if (/FlowPulseAndroid/.test(ua)) return true; /* установленное Android-приложение FlowPulse */
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    return (coarse || /Android|iPhone|iPod/.test(ua)) && small;
  } catch (e) { return false; }
};
const fnv = (str) => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
const codeHash = (code) => fnv(`flowpulse-admin:${code}`);
/* Сохранённые входы: на устройстве хранится только id и отпечаток PIN, сам PIN не хранится.
   Если PIN сменили, сохранённый вход перестаёт работать до нового ввода. */
const SAVED_KEY = 'flowpulse-saved-accounts';
const pinTag = (id, pin) => fnv(`flowpulse-pin:${id}:${pin}`);
const newCode = () => {
  try { const a = new Uint32Array(1); window.crypto.getRandomValues(a); return String(a[0] % 1000000).padStart(6, '0'); } catch (e) { return String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
};
const deviceLabel = () => {
  const ua = (window.navigator && window.navigator.userAgent) || '';
  const os = /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'компьютер';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /YaBrowser\//.test(ua) ? 'Яндекс Браузер' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'браузер';
  return `${os} · ${br}`;
};
const clone = (o) => JSON.parse(JSON.stringify(o));
const upsert = (arr, items) => {
  if (!items.length) return arr;
  const map = new Map(arr.map((x) => [x.id, x]));
  items.forEach((x) => map.set(x.id, x));
  return [...map.values()];
};
/* ---------- облачная база: Supabase (APK / программа для ПК) или база артефакта Claude ---------- */
const supaConf = () => (typeof window !== 'undefined' && window.FP_SUPABASE && window.supabase && typeof window.supabase.createClient === 'function' ? window.FP_SUPABASE : null);
const hasClaude = () => typeof window !== 'undefined' && !!window.claude && typeof window.claude.use === 'function';
const hasCloud = () => !!supaConf() || hasClaude();
const SUPA_TABLE = 'fp_docs';
const supaErr = (e) => {
  const msg = String((e && (e.message || e.code)) || e || '');
  const code = /fetch|network|Failed|timeout|ECONN|offline/i.test(msg) ? 'unavailable' : /row-level|permission|42501|401|403|JWT/i.test(msg) ? 'invalid_argument' : /too large|413|payload|check constraint/i.test(msg) ? 'invalid_argument' : 'unavailable';
  const err = new Error(msg || 'supabase error'); err.code = code; return err;
};
let supaClient = null;
const supaDb = () => {
  const conf = supaConf();
  if (!supaClient) supaClient = window.supabase.createClient(conf.url, conf.key, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 20 } } });
  const sb = supaClient;
  return {
    collection: (col) => ({
      onSnapshot: (cb, onErr) => {
        let alive = true;
        let loaded = false;
        const map = new Map();
        const emit = () => {
          if (!alive) return;
          const docs = [...map.keys()].sort().map((id) => ({ id, exists: true, data: () => map.get(id), metadata: { fromCache: false, hasPendingWrites: false } }));
          cb({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: () => [] });
        };
        let seq = 0;
        const load = async () => {
          const my = ++seq;
          const { data, error } = await sb.from(SUPA_TABLE).select('id,data').eq('col', col);
          if (error) throw supaErr(error);
          if (!alive || my !== seq) return;
          map.clear(); (data || []).forEach((r) => map.set(r.id, r.data));
          loaded = true; emit();
        };
        const fail = (e) => { if (alive && !loaded && onErr) onErr(supaErr(e)); };
        const ch = sb.channel(`fp-${col}-${Math.random().toString(36).slice(2)}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: SUPA_TABLE }, (p) => {
            const row = p.eventType === 'DELETE' ? p.old : p.new;
            if (!row || row.col !== col || !row.id) return;
            if (p.eventType === 'DELETE') map.delete(row.id); else if (row.data) map.set(row.id, row.data);
            if (loaded) emit();
          })
          .subscribe((st) => { if (st === 'SUBSCRIBED') load().catch(() => {}); });
        load().catch(fail);
        /* страховка: если живое соединение оборвалось, данные всё равно подтягиваются */
        const iv = setInterval(() => { load().catch(() => {}); }, 12000);
        return () => { alive = false; clearInterval(iv); try { sb.removeChannel(ch); } catch (e) { /* уже закрыт */ } };
      },
      doc: (id) => ({
        set: async (data) => { const { error } = await sb.from(SUPA_TABLE).upsert({ col, id, data, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }); if (error) throw supaErr(error); },
        delete: async () => { const { error } = await sb.from(SUPA_TABLE).delete().eq('col', col).eq('id', id); if (error) throw supaErr(error); },
      }),
    }),
  };
};
const openCloudDb = () => (supaConf() ? Promise.resolve().then(() => supaDb()) : window.claude.use('db'));
const loadPref = (k, def) => { try { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
const savePref = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* без сохранения */ } };

export default function App() {
  const cloudPossible = hasCloud();
  const [db, setDb] = useState(() => (cloudPossible ? { v: 3, people: [], tickets: [], notifs: [], meta: [] } : loadDb() || seed(Date.now())));
  const [isPhone] = useState(() => detectPhone());
  const [deviceId] = useState(() => getDeviceId());
  const [codeModal, setCodeModal] = useState(null);
  const [savedAcc, setSavedAccState] = useState(() => { const v = loadPref(SAVED_KEY, []); return Array.isArray(v) ? v.filter((x) => x && x.id && x.tag) : []; });
  const setSavedAcc = (fn) => setSavedAccState((s0) => { const n = typeof fn === 'function' ? fn(s0) : fn; savePref(SAVED_KEY, n); return n; });
  const rememberAcc = (p) => setSavedAcc((s0) => [{ id: p.id, tag: pinTag(p.id, p.pin), at: Date.now() }, ...s0.filter((x) => x.id !== p.id)].slice(0, 8));
  const forgetAcc = (id) => setSavedAcc((s0) => s0.filter((x) => x.id !== id));
  const [sync, setSync] = useState(cloudPossible ? 'connecting' : 'local');
  const [cloud, setCloud] = useState(null);
  const [readOnly, setReadOnly] = useState(false);
  const [install, setInstall] = useState(null);
  const [mode, setModeState] = useState(() => loadPref('flowpulse-mode', typeof window !== 'undefined' && window.innerWidth >= 1400 ? 'split' : typeof window !== 'undefined' && window.innerWidth >= 900 ? 'desktop' : 'mobile'));
  const [sessions, setSessionsState] = useState(() => loadPref('flowpulse-sessions', { mobile: null, desktop: null }));
  const [nav, setNavAll] = useState(() => {
    const ss = loadPref('flowpulse-sessions', { mobile: null, desktop: null });
    const r = (id) => (id && id[0] === 'a' ? 'admin' : id && id[0] === 's' ? 'staff' : 'user');
    return { mobile: { screen: defaultScreen(r(ss.mobile), 'mobile'), selId: null }, desktop: { screen: defaultScreen(r(ss.desktop), 'desktop'), selId: null } };
  });
  const [toast, setToast] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [barOpen, setBarOpen] = useState(false);
  const barRef = useRef(null);
  const [barH, setBarH] = useState(64);
  const dbRef = useRef(db);
  dbRef.current = db;
  const cloudRef = useRef(null);
  const resyncRef = useRef(() => {});

  const setMode = (m) => { setModeState(m); savePref('flowpulse-mode', m); };
  const setSessions = (fn) => setSessionsState((s) => { const n = typeof fn === 'function' ? fn(s) : fn; savePref('flowpulse-sessions', n); return n; });

  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);
  useEffect(() => { if (!toast) return undefined; const i = setTimeout(() => setToast(null), 3400); return () => clearTimeout(i); }, [toast]);
  useEffect(() => {
    const el = barRef.current; if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight)); ro.observe(el); return () => ro.disconnect();
  }, []);

  /* ---------- подключение к общей облачной базе (единая информационная среда) ---------- */
  useEffect(() => {
    if (!cloudPossible) return undefined;
    let alive = true;
    const unsubs = [];
    const goLocal = () => { if (!alive) return; setDb(loadDb() || seed(Date.now())); setSync('local'); };
    const timer = setTimeout(() => { if (alive) setSync((s) => (s === 'connecting' ? 'slow' : s)); }, 10000);
    /* подписка на коллекции; повторяется, когда приложение снова на экране или вернулась сеть */
    const subscribe = (cdb, quiet) => {
      unsubs.splice(0).forEach((u) => { try { u(); } catch (e) { /* уже отписано */ } });
      const got = {};
      Object.keys(COL).forEach((k) => {
        unsubs.push(cdb.collection(COL[k]).onSnapshot((snap) => {
          const arr = snap.docs.filter((d) => d.exists).map((d) => clone(d.data()));
          setDb((d) => ({ ...d, [k]: arr }));
          if (!snap.metadata.fromCache) {
            got[k] = true;
            if (got.tickets && got.people && got.notifs) { clearTimeout(timer); setSync('cloud'); setNow(Date.now()); }
          }
        }, (e) => { clearTimeout(timer); if (alive) { setSync('error'); if (!quiet) setToast(`Нет связи с общей базой (${e.code})`); } }));
      });
    };
    let lastResync = 0;
    const resync = () => {
      const cdb = cloudRef.current;
      if (!alive || !cdb) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const t = Date.now(); if (t - lastResync < 1500) return; lastResync = t;
      subscribe(cdb, true);
    };
    resyncRef.current = () => { lastResync = 0; resync(); };
    const onVis = () => { if (document.visibilityState === 'visible') resync(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', resync);
    window.addEventListener('focus', resync);
    window.addEventListener('pageshow', resync);
    const offEvents = () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', resync); window.removeEventListener('focus', resync); window.removeEventListener('pageshow', resync); };
    openCloudDb().then((cdb) => {
      if (!alive) return;
      if (!cdb) { clearTimeout(timer); goLocal(); return; }
      cloudRef.current = cdb;
      setCloud(cdb);
      subscribe(cdb, false);
      if (hasClaude()) window.claude.use('user').then((u) => { if (u && alive) Promise.resolve(u.can('data.write')).then((v) => { if (v === false) setReadOnly(true); }).catch(() => {}); }).catch(() => {});
    }).catch(() => { clearTimeout(timer); goLocal(); });
    if (hasClaude()) window.claude.use('desktop').then((d) => {
      if (!d || !d.install || !alive) return;
      Promise.resolve(d.install.state()).then((st) => { if (alive && (st === 'available' || st === 'installed')) setInstall({ api: d.install, state: st }); }).catch(() => {});
    }).catch(() => {});
    return () => { alive = false; clearTimeout(timer); offEvents(); unsubs.forEach((u) => u()); };
  }, []);

  /* ---------- локальный режим: localStorage + синхронизация вкладок ---------- */
  useEffect(() => { if (sync === 'local') { try { window.localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* без сохранения */ } } }, [db, sync]);
  useEffect(() => {
    if (sync !== 'local') return undefined;
    const onStorage = (e) => { if (e.key === STORE_KEY && e.newValue) { try { const d = JSON.parse(e.newValue); if (d && d.v === 3) { setDb(d); setNow(Date.now()); } } catch (err) { /* игнор */ } } };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [sync]);

  /* ---------- запись: сразу в интерфейс + в общую базу ---------- */
  const reportErr = (e) => {
    const code = e && e.code;
    if (code === 'invalid_argument') { setReadOnly((r) => r); setToast('Изменение не сохранено: нет прав на запись или слишком большое фото'); } else if (code === 'quota_exceeded') setToast('Общая база заполнена: сбросьте демо-данные');
    else setToast('Не удалось сохранить в общую базу, попробуйте ещё раз');
  };
  const writeQueue = useRef(Promise.resolve());
  const cloudOps = (ops) => {
    const cdb = cloudRef.current;
    if (!cdb) return;
    writeQueue.current = writeQueue.current.then(async () => {
      for (const op of ops) {
        try {
          const ref = cdb.collection(COL[op.k]).doc(op.id);
          if (op.del) await ref.delete(); else await ref.set(clone(op.data));
        } catch (e) {
          if (e && e.code === 'unavailable') {
            await new Promise((r) => setTimeout(r, 400 + Math.random() * 600));
            try { const ref = cdb.collection(COL[op.k]).doc(op.id); if (op.del) await ref.delete(); else await ref.set(clone(op.data)); } catch (e2) { reportErr(e2); }
          } else reportErr(e);
        }
      }
    });
  };
  const commit = ({ tickets = [], people = [], notifs = [], meta = [] }) => {
    setDb((d) => ({ ...d, tickets: upsert(d.tickets, tickets), people: upsert(d.people, people), notifs: upsert(d.notifs, notifs), meta: upsert(d.meta || [], meta) }));
    if (cloudRef.current) cloudOps([...tickets.map((x) => ({ k: 'tickets', id: x.id, data: x })), ...people.map((x) => ({ k: 'people', id: x.id, data: x })), ...notifs.map((x) => ({ k: 'notifs', id: x.id, data: x })), ...meta.map((x) => ({ k: 'meta', id: x.id, data: x }))]);
  };

  /* ---------- рабочее место администратора ---------- */
  /* Две привязки: компьютер (полная админ-панель) и один телефон (мобильный кабинет администратора). */
  const META_ID = { pc: 'admin', phone: 'admin_phone' };
  const binding = (db.meta || []).find((m) => m.id === META_ID.pc) || null;
  const phoneBinding = (db.meta || []).find((m) => m.id === META_ID.phone) || null;
  const isAdminDevice = !isPhone && !!deviceId && !!binding && binding.deviceId === deviceId;
  const isAdminPhone = isPhone && !!deviceId && !!phoneBinding && phoneBinding.deviceId === deviceId;
  const mobileAdminOk = isAdminPhone || isAdminDevice;
  const canReset = !isPhone && (!binding || isAdminDevice);
  const bindHere = (kind, verb) => {
    const code = newCode();
    commit({ meta: [{ id: META_ID[kind], deviceId, label: deviceLabel(), boundAt: Date.now(), codeHash: codeHash(code) }] });
    setCodeModal({ code, verb, kind });
  };
  const unbind = (kind) => {
    const id = META_ID[kind];
    setDb((d) => ({ ...d, meta: (d.meta || []).filter((m) => m.id !== id) }));
    if (cloudRef.current) cloudOps([{ k: 'meta', id, del: true }]);
    setToast(kind === 'pc' ? 'Компьютер отвязан от админ-панели' : 'Телефон отвязан от кабинета администратора');
  };

  const person = (id) => db.people.find((p) => p.id === id);
  /* Однократно при запуске: вход, выполненный до появления этой функции, тоже попадает в сохранённые. */
  const migratedRef = useRef(false);
  useEffect(() => {
    if (migratedRef.current || !db.people.length) return;
    migratedRef.current = true;
    if (loadPref('flowpulse-saved-migrated', false)) return;
    savePref('flowpulse-saved-migrated', true);
    ['mobile', 'desktop'].forEach((dv) => {
      const p = db.people.find((x) => x.id === sessions[dv]);
      if (!p || !p.active || (p.role === 'admin' && (dv === 'mobile' || isPhone))) return;
      if (!savedAcc.some((x) => x.id === p.id)) rememberAcc(p);
    });
  }, [db.people]);
  const sessionOf = (device) => {
    const p = person(sessions[device]);
    if (!p || !p.active) return null;
    if (p.role === 'admin' && !(device === 'mobile' ? mobileAdminOk : isAdminDevice)) return null;
    return p;
  };
  const noticeOf = (device) => {
    const p = person(sessions[device]);
    if (p && !p.active) return `Учётная запись «${p.name}» отключена администратором.`;
    return '';
  };
  const gateOf = (device) => {
    const p = person(sessions[device]);
    if (!p || !p.active || p.role !== 'admin') return null;
    if (device === 'mobile' ? mobileAdminOk : isAdminDevice) return null;
    const kind = device === 'mobile' ? 'phone' : 'pc';
    return { person: p, kind, binding: kind === 'pc' ? binding : phoneBinding, deviceOk: !!deviceId, canBind: kind === 'pc' ? !isPhone : isPhone };
  };
  const setNav = (device) => (patch) => setNavAll((n) => ({ ...n, [device]: { ...n[device], ...patch } }));

  const loginAs = (device, p) => {
    setSessions((s) => ({ ...s, [device]: p.id }));
    setNavAll((n) => ({ ...n, [device]: { screen: defaultScreen(p.role, device), selId: null } }));
  };

  /* ---------- единая точка изменения данных: статус + журнал + уведомления ---------- */
  const mutate = (me, id, patch, logs, notify) => {
    const t0 = Date.now();
    setNow(t0);
    const d = dbRef.current;
    const x = d.tickets.find((t) => t.id === id);
    if (!x) return;
    const L = Array.isArray(logs) ? logs : [logs];
    const admins = d.people.filter((p) => p.role === 'admin' && p.active).map((p) => p.id);
    const list = notify(admins).flat().filter((n) => n && n.to && n.to !== me.id);
    const nt = { ...x, ...patch(x), history: [...x.history, ...L.map((a) => ({ t: t0, role: ROLE_LABEL[me.role], actor: me.name, action: a }))] };
    commit({ tickets: [nt], notifs: list.map((n) => ({ id: rid(), to: n.to, text: n.text, ticketId: id, t: t0, read: false })) });
  };
  const toA = (admins, text) => admins.map((a) => ({ to: a, text }));
  const nameOf = (id) => (person(id) || {}).name || '—';

  const makeActions = (me) => ({
    review: (t) => { mutate(me, t.id, () => ({ status: 'На рассмотрении' }), t.type === 'kaizen' ? 'Взята на рассмотрение: оценка целесообразности' : 'Взята на рассмотрение', () => [{ to: t.authorId, text: `${t.id} взята на рассмотрение администратором` }]); setToast(`${t.id}: на рассмотрении`); },
    assign: (t, p) => {
      const isK = t.type === 'kaizen';
      const changed = p.assigneeId !== t.assigneeId;
      const status = ['Новая', 'На рассмотрении'].includes(t.status) || changed ? (isK ? 'Запланировано' : 'Назначен исполнитель') : t.status;
      mutate(me, t.id, () => ({ status, category: p.category, priority: p.priority, assigneeId: p.assigneeId, deadline: p.deadline }),
        `${changed || !t.assigneeId ? 'Назначен исполнитель' : 'Обновлено назначение'}: ${nameOf(p.assigneeId)}, приоритет «${p.priority}», категория «${p.category}», срок до ${fmtDate(p.deadline)}`,
        () => [{ to: p.assigneeId, text: `Вам назначена ${isK ? 'инициатива' : 'заявка'} ${t.id} (${p.priority}), срок до ${fmtDate(p.deadline)}` }, { to: t.authorId, text: `${t.id}: назначен исполнитель — ${nameOf(p.assigneeId)}` }]);
      setToast(`${t.id}: исполнитель назначен`);
    },
    approve: (t, p) => {
      mutate(me, t.id, () => ({ status: 'Запланировано', category: p.category, priority: p.priority, assigneeId: p.assigneeId, deadline: p.deadline, feasibility: p.feasibility }),
        [`Одобрено. Целесообразность: ${p.feasibility.toLowerCase()}`, `Запланировано. Исполнитель: ${nameOf(p.assigneeId)}, срок внедрения до ${fmtDate(p.deadline)}`],
        () => [{ to: t.authorId, text: `Ваша инициатива ${t.id} одобрена и запланирована к внедрению` }, { to: p.assigneeId, text: `Вам назначено внедрение Kaizen-инициативы ${t.id}, срок до ${fmtDate(p.deadline)}` }]);
      setToast(`${t.id}: одобрено и назначено`);
    },
    reject: (t, reason, feas) => { mutate(me, t.id, () => ({ status: 'Отклонена', rejectReason: reason, feasibility: feas || t.feasibility }), `Отклонена. Причина: ${reason}`, () => [{ to: t.authorId, text: `${t.id} отклонена. Причина: ${reason}` }]); setToast(`${t.id}: отклонена с причиной`); },
    accept: (t) => {
      const isK = t.type === 'kaizen';
      mutate(me, t.id, (x) => ({ status: isK ? 'На этапе внедрения' : 'Принята в работу', acceptedAt: x.acceptedAt || Date.now() }),
        t.status === 'Возвращена на доработку' ? 'Принята в работу повторно (доработка)' : isK ? 'Принята в работу: этап внедрения' : 'Принята в работу',
        (admins) => [{ to: t.authorId, text: `${t.id} принята в работу. Исполнитель: ${me.name}` }, toA(admins, `${me.name} принял(а) ${t.id} в работу`)]);
      setToast(`${t.id}: принята в работу`);
    },
    delay: (t, reason) => { mutate(me, t.id, () => ({ delayReason: reason }), `Указана причина задержки: ${reason}`, (admins) => [toA(admins, `${t.id}: задержка — ${reason}`), { to: t.authorId, text: `${t.id}: исполнитель сообщил о задержке` }]); setToast('Причина задержки отправлена'); },
    submitReport: (t, r) => { mutate(me, t.id, () => ({ status: 'На проверке', before: r.before, after: r.after, report: r.report, reportedAt: Date.now(), adminNote: '' }), 'Отчёт с фото «До/После» отправлен на проверку администратору', (admins) => [toA(admins, `${me.name} отправил(а) отчёт по ${t.id} на проверку`)]); setToast(`${t.id}: отчёт отправлен на проверку`); },
    adminConfirm: (t, e) => {
      const isK = t.type === 'kaizen';
      mutate(me, t.id, () => ({ status: isK ? 'Внедрено' : 'Выполнена', completedAt: Date.now(), delayReason: '', effectNote: isK ? e.effectNote : '', effectHours: isK ? e.effectHours : 0 }),
        isK ? `Внедрение подтверждено. Эффект: ${e.effectNote}${e.effectHours ? ` (${e.effectHours} ч/мес)` : ''}` : 'Выполнение подтверждено, результат направлен пользователю',
        () => [{ to: t.authorId, text: `${t.id} ${isK ? 'внедрена' : 'выполнена'}. Подтвердите результат и поставьте оценку` }, { to: t.assigneeId, text: `Администратор принял ваш отчёт по ${t.id}` }]);
      setToast(`${t.id}: ${isK ? 'внедрено' : 'выполнено'}, пользователь уведомлён`);
    },
    adminReturn: (t, c) => { mutate(me, t.id, () => ({ status: 'Возвращена на доработку', adminNote: c }), `Возвращена на доработку администратором: «${c}»`, () => [{ to: t.assigneeId, text: `${t.id} возвращена на доработку: ${c}` }]); setToast(`${t.id}: возвращена исполнителю`); },
    userClose: (t, rating, fb) => { mutate(me, t.id, () => ({ status: 'Закрыта', rating, feedback: fb }), `Результат подтверждён, оценка ${rating}/5${fb ? `: «${fb}»` : ''}. ${t.type === 'kaizen' ? 'Улучшение закреплено в процессе' : 'Заявка закрыта'}`, (admins) => [toA(admins, `${t.id} закрыта пользователем, оценка ${rating}/5`), { to: t.assigneeId, text: `Ваша работа по ${t.id} оценена на ${rating}/5` }]); setToast(`Спасибо! ${t.id} закрыта`); },
    userReturn: (t, c) => { mutate(me, t.id, (x) => ({ status: 'Возвращена на доработку', reopenCount: x.reopenCount + 1, adminNote: c }), `Возвращена на доработку пользователем: «${c}»`, (admins) => [toA(admins, `${t.id} возвращена пользователем: ${c}`), { to: t.assigneeId, text: `${t.id} возвращена пользователем на доработку` }]); setToast(`${t.id}: возвращена на доработку`); },
    reopen: (t, c) => { mutate(me, t.id, (x) => ({ status: 'Возвращена на доработку', reopenCount: x.reopenCount + 1, adminNote: c, rating: null, feedback: '' }), `Повторно открыта пользователем: «${c}»`, (admins) => [toA(admins, `${t.id} открыта повторно: ${c}`), { to: t.assigneeId, text: `${t.id} открыта повторно пользователем` }]); setToast(`${t.id}: открыта повторно`); },
  });

  const createTicket = (me, f) => {
    const t0 = Date.now();
    const prefix = f.type === 'kaizen' ? 'KZ' : 'PR';
    const nums = dbRef.current.tickets.filter((t) => t.type === f.type).map((t) => parseInt(t.id.split('-')[1], 10) || 0);
    const id = `${prefix}-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`;
    const ticket = {
      id, type: f.type, title: f.title.trim(), category: f.category, location: f.location.trim(), description: f.description.trim(), solution: f.solution.trim(), effect: f.effect.trim(), photo: f.photo,
      authorId: me.id, createdAt: t0, status: 'Новая', priority: null, assigneeId: null, deadline: null, acceptedAt: null, reportedAt: null, completedAt: null, delayReason: '', before: null, after: null, report: '', rating: null, feedback: '', reopenCount: 0, rejectReason: '', feasibility: '', adminNote: '', effectNote: '', effectHours: 0,
      history: [{ t: t0, role: ROLE_LABEL[me.role], actor: me.name, action: f.type === 'kaizen' ? 'Подана Kaizen-инициатива' : 'Создана заявка о проблеме' }],
    };
    setNow(t0);
    commit({ tickets: [ticket], notifs: dbRef.current.people.filter((p) => p.role === 'admin' && p.active).map((p) => ({ id: rid(), to: p.id, text: `${f.type === 'kaizen' ? 'Новая Kaizen-инициатива' : 'Новая заявка'} ${id} от ${me.name}: «${ticket.title}»`, ticketId: id, t: t0, read: false })) });
    setToast(`${id} зарегистрирована. Администратор получил уведомление`);
    return id;
  };

  const authFor = (device) => ({
    saved: savedAcc.map((e) => ({ ...e, person: person(e.id) })).filter((x) => x.person),
    forget: (id) => { forgetAcc(id); setToast('Сохранённый вход удалён с этого устройства'); },
    quickLogin: (id) => {
      const entry = savedAcc.find((x) => x.id === id);
      const p = person(id);
      if (!entry || !p) { forgetAcc(id); return 'Учётная запись не найдена.'; }
      if (!p.active) return 'Учётная запись отключена администратором.';
      if (pinTag(p.id, p.pin) !== entry.tag) return 'PIN-код этой учётной записи изменён. Введите новый PIN.';
      loginAs(device, p); rememberAcc(p); setToast(`Вход выполнен: ${p.name} (${ROLE_LABEL[p.role]})`);
      return '';
    },
    login: (login, pin, remember = true) => {
      const p = db.people.find((x) => x.login === login);
      if (!p || p.pin !== pin) return 'Неверный табельный номер или PIN-код.';
      if (!p.active) return 'Учётная запись отключена администратором.';
      loginAs(device, p); setToast(`Вход выполнен: ${p.name} (${ROLE_LABEL[p.role]})`);
      if (remember) rememberAcc(p); else forgetAcc(p.id);
      return '';
    },
    register: (r, remember = true) => {
      if (db.people.some((p) => p.login === r.login)) return 'Такой табельный номер уже зарегистрирован.';
      if (dbRef.current.people.some((x) => x.login === r.login)) return 'Такой табельный номер уже зарегистрирован.';
      const p = { id: 'u' + rid(), role: 'user', active: true, createdAt: Date.now(), ...r };
      commit({ people: [p], notifs: db.people.filter((x) => x.role === 'admin').map((a) => ({ id: rid(), to: a.id, text: `Зарегистрирован новый пользователь: ${p.name} (${p.position})`, ticketId: '', t: Date.now(), read: false })) });
      loginAs(device, p); setToast(`Учётная запись создана: ${p.name}`);
      if (remember) rememberAcc(p);
      return '';
    },
    logout: () => { setSessions((s) => ({ ...s, [device]: null })); setNavAll((n) => ({ ...n, [device]: { screen: 'home', selId: null } })); },
    readOne: (nid) => { const n = dbRef.current.notifs.find((x) => x.id === nid); if (n && !n.read) commit({ notifs: [{ ...n, read: true }] }); },
    readAll: () => { const me = sessionOf(device); if (me) commit({ notifs: dbRef.current.notifs.filter((n) => n.to === me.id && !n.read).map((n) => ({ ...n, read: true })) }); },
    reset: canReset ? () => resetAll() : null,
    adminDevice: { binding, phoneBinding, isAdminDevice, isAdminPhone, here: device === 'mobile' ? 'phone' : 'pc', onUnbind: unbind, onRegen: (kind) => bindHere(kind, 'regen') },
    bindFirst: (pin) => {
      const kind = device === 'mobile' ? 'phone' : 'pc';
      const p = person(sessions[device]);
      if (!p || p.role !== 'admin') return 'Сначала войдите как администратор.';
      if (kind === 'pc' && isPhone) return 'Телефон нельзя привязать как компьютер администратора.';
      if (kind === 'phone' && !isPhone) return 'Мобильный кабинет администратора привязывается с телефона.';
      if (!deviceId) return 'Этот браузер не сохраняет данные (приватный режим?): привязка невозможна.';
      if ((dbRef.current.meta || []).some((m) => m.id === META_ID[kind])) return kind === 'pc' ? 'Админ-панель уже привязана к другому компьютеру.' : 'Кабинет администратора уже привязан к другому телефону.';
      if (pin !== p.pin) return 'Неверный PIN-код администратора.';
      bindHere(kind, 'bind');
      return '';
    },
    rebind: (code, pin) => {
      const kind = device === 'mobile' ? 'phone' : 'pc';
      const p = person(sessions[device]);
      const b = (dbRef.current.meta || []).find((m) => m.id === META_ID[kind]);
      if (!p || p.role !== 'admin') return 'Сначала войдите как администратор.';
      if (kind === 'pc' && isPhone) return 'Телефон нельзя привязать как компьютер администратора.';
      if (kind === 'phone' && !isPhone) return 'Мобильный кабинет администратора привязывается с телефона.';
      if (!deviceId) return 'Этот браузер не сохраняет данные (приватный режим?): привязка невозможна.';
      if (!b || codeHash(code) !== b.codeHash) return 'Неверный код восстановления.';
      if (pin !== p.pin) return 'Неверный PIN-код администратора.';
      bindHere(kind, 'move');
      return '';
    },
    addAccount: (f) => {
      if (db.people.some((p) => p.login === f.login)) return 'Такой табельный номер уже есть.';
      if (dbRef.current.people.some((p) => p.login === f.login)) return 'Такой табельный номер уже есть.';
      commit({ people: [{ id: f.role[0] + rid(), name: f.name, position: f.position, login: f.login, pin: '0000', role: f.role, active: true, createdAt: Date.now() }] });
      setToast(`Создана учётная запись: ${f.name}`);
      return '';
    },
    updatePerson: (id, patch, msg) => { const p = dbRef.current.people.find((x) => x.id === id); if (p) { commit({ people: [{ ...p, ...patch }] }); setToast(msg || 'Права доступа обновлены'); } },
    changePin: (oldPin, newPin) => {
      const me = sessionOf(device);
      const p = me && dbRef.current.people.find((x) => x.id === me.id);
      if (!p) return 'Сначала войдите в учётную запись.';
      if (oldPin !== p.pin) return 'Текущий PIN указан неверно.';
      if (newPin === p.pin) return 'Новый PIN совпадает с текущим.';
      commit({ people: [{ ...p, pin: newPin }] });
      if (savedAcc.some((x) => x.id === p.id)) rememberAcc({ ...p, pin: newPin });
      setToast('PIN-код изменён');
      return '';
    },
  });

  /* Сброс демо-заявок: учётные записи, PIN-коды, роли и привязка ПК СОХРАНЯЮТСЯ.
     Добавляются только отсутствующие демо-сотрудники (например, в пустой базе). */
  const resetAll = () => {
    const cur = dbRef.current;
    const s0 = seed(Date.now());
    const have = new Set(cur.people.map((p) => p.id));
    const missing = s0.people.filter((p) => !have.has(p.id));
    const fresh = { ...s0, people: [...cur.people, ...missing], meta: cur.meta || [] };
    setNavAll((n) => ({ mobile: { ...n.mobile, selId: null }, desktop: { ...n.desktop, selId: null } }));
    if (cloudRef.current) {
      const keepT = new Set(s0.tickets.map((t) => t.id));
      const ops = [
        ...cur.notifs.map((n) => ({ k: 'notifs', id: n.id, del: true })),
        ...cur.tickets.filter((t) => !keepT.has(t.id)).map((t) => ({ k: 'tickets', id: t.id, del: true })),
        ...missing.map((x) => ({ k: 'people', id: x.id, data: x })),
        ...s0.tickets.map((x) => ({ k: 'tickets', id: x.id, data: x })),
        ...s0.notifs.map((x) => ({ k: 'notifs', id: x.id, data: x })),
      ];
      setDb(fresh);
      cloudOps(ops);
      setToast(cur.people.length ? 'Демо-заявки восстановлены. Учётные записи сохранены' : 'Демо-данные загружены в общую базу');
    } else { setDb(fresh); setToast(cur.people.length ? 'Демо-заявки восстановлены. Учётные записи сохранены' : 'Демо-данные загружены'); }
  };

  const quick = (device, role) => {
    const p = person(PERSONA[role]);
    if (!p) return;
    loginAs(device, p);
    if (!p.active) setToast(`${p.name}: учётная запись отключена администратором`);
  };

  const renderDevice = (device, wide) => {
    const me = sessionOf(device);
    const props = { me, db, now, nav: nav[device], setNav: setNav(device), actions: me ? makeActions(me) : {}, onCreate: createTicket, auth: authFor(device), notice: noticeOf(device) };
    props.gate = gateOf(device);
    return device === 'mobile' ? <MobileApp {...props} /> : <DesktopApp {...props} wide={wide} />;
  };

  const ready = sync !== 'connecting' && sync !== 'slow' && db.people.length > 0;
  const roleOf = (device) => { const p = sessionOf(device); return p ? p.role : null; };
  const roleOf2 = (device) => { const p = person(sessions[device]); return p && p.active ? p.role : null; };
  const RoleSeg = ({ device, short }) => (
    <div className="flex flex-wrap rounded-xl bg-white/10 p-1">
      {['user', 'admin', 'staff'].map((r) => {
        const I = r === 'user' ? User : r === 'admin' ? Shield : Wrench;
        return (
          <button key={r} type="button" onClick={() => quick(device, r)} className={cx('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 fs-13 font-bold transition', roleOf2(device) === r ? 'bg-white text-navy' : 'text-gray-300 hover:text-white')}>
            <I size={15} />{ROLE_LABEL[r]}{!short && <span className="hidden font-semibold opacity-70 sm:inline"> · {(person(PERSONA[r]) || {}).name}</span>}
          </button>
        );
      })}
    </div>
  );
  const effMode = isPhone ? 'mobile' : mode;
  const MODES = [{ k: 'mobile', l: 'Мобильное приложение (Телефон)', I: Smartphone }, { k: 'desktop', l: 'Компьютерная программа (ПК Админ-панель)', I: Monitor }, { k: 'split', l: 'Оба экрана · синхронно', I: BarChart3 }];

  return (
    <div className="fp min-h-screen bg-page" style={{ '--hdr': `${barH}px` }}>
      <style>{STYLE}</style>
      <header ref={barRef} className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <div className="order-first flex items-center gap-2"><Logo size="sm" /><span className="hidden fs-13 text-soft lg:inline">демо-стенд · СРО 4</span></div>
          {!isPhone && <div className={cx('w-full flex-wrap items-center gap-x-4 gap-y-2 sm:flex sm:w-auto', barOpen ? 'flex' : 'hidden')}>
          {!isPhone && <div className="flex flex-wrap rounded-xl bg-white/10 p-1">
            {MODES.map((m) => <button key={m.k} type="button" onClick={() => setMode(m.k)} className={cx('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 fs-13 font-bold transition', mode === m.k ? 'bg-brand text-white' : 'text-gray-300 hover:text-white')}><m.I size={15} />{m.l}</button>)}
          </div>}
          {effMode === 'split'
            ? <div className="flex flex-wrap items-center gap-2"><span className="fs-13 font-bold text-soft">Телефон:</span><RoleSeg device="mobile" short /><span className="fs-13 font-bold text-soft">ПК:</span><RoleSeg device="desktop" short /></div>
            : <RoleSeg device={effMode} />}
          </div>}
          <div className="order-first ml-auto flex items-center gap-2 sm:order-none">
            {!isPhone && <button type="button" onClick={() => setBarOpen((o) => !o)} aria-expanded={barOpen} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 fs-13 font-bold sm:hidden"><User size={15} />{barOpen ? 'Скрыть' : 'Режим'}</button>}
            <SyncBadge sync={sync} onClick={() => { if (sync === 'local') { setToast(window.FP_SUPABASE ? 'Облачная база недоступна: проверьте интернет и перезапустите приложение' : 'Это устройство без общей базы: откройте FlowPulse по ссылке в приложении Claude'); return; } resyncRef.current(); setToast('Данные обновлены из общей базы'); }} />
            {install && !isPhone && (
              <button type="button" onClick={() => { try { if (install.state === 'installed' && install.api.open) install.api.open(); else Promise.resolve(install.api.request()).then(() => Promise.resolve(install.api.state()).then((st) => setInstall({ api: install.api, state: st }))).catch(() => {}); } catch (e) { /* недоступно */ } }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 fs-13 font-bold text-white hover:bg-white/20"><Monitor size={15} />{install.state === 'installed' ? 'Открыть программу для ПК' : 'Установить программу на компьютер'}</button>
            )}
            {canReset && <button type="button" onClick={resetAll} title="Сбросить демо-заявки (учётные записи сохранятся)" aria-label="Сбросить демо-заявки" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"><RotateCcw size={17} /></button>}
          </div>
        </div>
      </header>

      {sync === 'local' && (
        <div className="bg-amber-100 px-4 py-2 text-center fs-13 font-semibold text-amber-900">Автономный режим: заявки сохраняются только на этом устройстве и не видны на других. {typeof window !== 'undefined' && window.FP_SUPABASE ? 'Облачная база не загрузилась: проверьте интернет и перезапустите приложение.' : 'Для синхронизации откройте FlowPulse по ссылке в приложении Claude под тем же аккаунтом.'}</div>
      )}
      {sync === 'error' && <div className="bg-pink-100 px-4 py-2 text-center fs-13 font-semibold text-pink-900">Нет связи с общей базой. Проверьте интернет и нажмите на индикатор «Нет связи» вверху.</div>}
      {readOnly && <div className="bg-amber-100 px-4 py-2 text-center fs-15 font-semibold text-amber-900">У вас доступ только для просмотра: изменения не сохраняются. Попросите владельца выдать права «Contributor».</div>}
      {(sync === 'connecting' || sync === 'slow') && (
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-hair" style={{ borderTopColor: '#0062E3' }} />
          <div className="fs-22 font-bold">Подключение к общей базе данных…</div>
          <p className="max-w-md fs-15 text-muted">{sync === 'slow' ? 'База пока не отвечает. Проверьте интернет — подключение продолжается автоматически.' : 'Телефон и компьютер работают с одними и теми же данными.'}</p>
        </div>
      )}
      {sync !== 'connecting' && sync !== 'slow' && db.people.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <Logo dark />
          <div className="fs-28 font-bold">Общая база пуста</div>
          <p className="max-w-md fs-15 text-muted">Загрузите демонстрационные данные: сотрудников хаба, заявки и Kaizen-инициативы на разных стадиях.</p>
          <Btn onClick={resetAll}><RotateCcw size={18} />Загрузить демо-данные</Btn>
        </div>
      )}
      {ready && effMode === 'mobile' && (
        <div className="stage flex flex-wrap items-start justify-center gap-8 px-4 py-8">
          {renderDevice('mobile')}
          {!isPhone && <div className="guide"><DemoGuide role={roleOf('mobile')} /></div>}
        </div>
      )}
      {ready && effMode === 'desktop' && <div style={{ height: `calc(100vh - ${barH}px)` }}>{renderDevice('desktop', true)}</div>}
      {ready && effMode === 'split' && (
        <div className="stage flex flex-wrap items-start justify-center gap-6 px-4 py-6">
          {renderDevice('mobile')}
          <div className="win min-w-0 flex-1 overflow-hidden rounded-2xl bg-white shadow-2xl" style={{ minWidth: 640 }}>
            <div className="flex h-9 items-center gap-2 border-b border-hair bg-page px-4"><span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-amber-400" /><span className="h-3 w-3 rounded-full bg-emerald-400" /><span className="ml-3 rounded-md bg-white px-3 py-0.5 fs-13 text-muted">flowpulse.kz / компьютерная программа</span></div>
            <div style={{ height: 'calc(100% - 36px)' }}>{renderDevice('desktop', false)}</div>
          </div>
        </div>
      )}

      {codeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Код восстановления">
          <Card className="w-full max-w-md">
            <div className="flex items-center gap-2 fs-15 font-bold text-brand"><Shield size={18} />{codeModal.verb === 'regen' ? `Новый код восстановления ${codeModal.kind === 'phone' ? 'телефона' : 'компьютера'}` : codeModal.verb === 'move' ? `Привязка перенесена на этот ${codeModal.kind === 'phone' ? 'телефон' : 'компьютер'}` : codeModal.kind === 'phone' ? 'Телефон привязан к кабинету администратора' : 'Компьютер привязан к админ-панели'}</div>
            <p className="mt-2 fs-15 text-ink">{codeModal.kind === 'phone' ? `Вход администратора в мобильном приложении теперь работает только на этом телефоне (${deviceLabel()}).` : `Админ-панель теперь открывается только на этом компьютере (${deviceLabel()}).`} Запишите код восстановления {codeModal.kind === 'phone' ? 'телефона' : 'компьютера'}: он понадобится, чтобы перенести привязку на другое устройство или браузер.</p>
            <div className="my-5 rounded-2xl bg-navy py-5 text-center text-4xl font-extrabold tracking-widest text-white" aria-label={`Код ${codeModal.code}`}>{codeModal.code.slice(0, 3)} {codeModal.code.slice(3)}</div>
            <p className="mb-4 fs-13 text-muted">Код показывается один раз. {codeModal.verb !== 'bind' ? 'Старый код больше не действует.' : ''}</p>
            <Btn full onClick={() => setCodeModal(null)}><CheckCircle2 size={18} />Я записал код</Btn>
          </Card>
        </div>
      )}
      {toast && <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-ink px-5 py-3 fs-15 font-semibold text-white shadow-2xl"><CheckCircle2 size={18} className="text-emerald-400" />{toast}</div>}
    </div>
  );
}
