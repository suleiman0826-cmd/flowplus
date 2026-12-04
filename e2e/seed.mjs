// Заполняет облачную базу демо-данными, только если она пуста (существующие данные не трогает)
import fs from 'fs';
const conf = JSON.parse(fs.readFileSync(new URL('../web/supabase.json', import.meta.url)));
const H = { apikey: conf.key, Authorization: `Bearer ${conf.key}`, 'Content-Type': 'application/json' };
const r = await fetch(`${conf.url}/rest/v1/fp_docs?select=id&col=eq.fp_people`, { headers: H });
if (!r.ok) throw new Error(`read failed ${r.status} ${await r.text()}`);
const people = await r.json();
console.log('people in cloud:', people.length);
if (people.length === 0) {
  const seed = JSON.parse(fs.readFileSync(new URL('../seed/seed.json', import.meta.url)));
  const rows = [];
  for (const [col, docs] of Object.entries(seed)) for (const [id, data] of Object.entries(docs)) rows.push({ col, id, data });
  const w = await fetch(`${conf.url}/rest/v1/fp_docs?on_conflict=col,id`, { method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(rows) });
  if (!w.ok) throw new Error(`seed failed ${w.status} ${await w.text()}`);
  console.log('seeded rows:', rows.length);
}
