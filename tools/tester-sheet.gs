// Tenfold: what friends do in the test, written into this sheet. Steps: notes/user-test.md
// "Log" gets a row for everything that happens, "People" one row a person.
const LOG = ['Time', 'Name', 'Group', 'What happened', 'Mode', 'Chapter', 'Level', 'Boss or obstacles', 'Seconds', 'Moves', 'Deals', 'Gold', 'Why', 'Visit', 'Device', 'Site', 'Version', 'ID'];
const PEOPLE = ['Name', 'Group', 'First seen', 'Last seen', 'Days played', 'Visits', 'Minutes', 'Campaign', 'Casual', 'Levels done', 'Losses', 'Last lost at', 'Last thing', 'Device', 'Site', 'ID'];
const FULL = 50000; // rows; after that nothing is added

function setup() { // run this once by hand: it makes the two tabs and asks for your permission
  tab('Log', LOG); tab('People', PEOPLE);
}
function tab(name, head) {
  const doc = SpreadsheetApp.getActiveSpreadsheet();
  let s = doc.getSheetByName(name);
  if (!s) { s = doc.insertSheet(name); s.appendRow(head); s.setFrozenRows(1); s.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return s;
}
// text from outside never becomes a formula
const text = (v, n) => { const s = String(v == null ? '' : v).slice(0, n || 80); return /^[=+\-@\t]/.test(s) ? "'" + s : s; };
const num = v => v === '' || v == null || !isFinite(v) ? '' : Number(v);
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doGet() { return ContentService.createTextOutput('Tenfold is listening.'); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e.postData.contents; if (raw.length > 100000) return out({ ok: 0 });
    const d = JSON.parse(raw), id = String(d.id || '').replace(/[^a-z0-9]/g, '').slice(0, 20);
    if (!id || !Array.isArray(d.rows)) return out({ ok: 0 });
    lock.waitLock(20000);
    const props = PropertiesService.getScriptProperties(), had = Number(props.getProperty('n' + id) || 0);
    const rows = d.rows.slice(0, 100).filter(r => Number(r.n) > had); // already here = sent twice
    if (!rows.length) return out({ ok: 1 });
    const log = tab('Log', LOG), at = log.getLastRow(); if (at > FULL) return out({ ok: 1 });
    log.getRange(at + 1, 1, rows.length, LOG.length).setValues(rows.map(r => [new Date(Number(r.t)), text(d.name, 24), text(d.group, 20), text(r.ev), text(r.m), num(r.ch), num(r.lv), text(r.w),
      num(r.s), num(r.mv), num(r.dl), num(r.g), text(r.d), num(r.v), text(d.dev), text(d.site), text(d.ver), id]));
    person(id, d, rows);
    props.setProperty('n' + id, String(Math.max.apply(null, rows.map(r => Number(r.n)))));
    return out({ ok: 1 });
  } catch (x) { return out({ ok: 0, why: String(x) }); } finally { lock.releaseLock(); }
}

function person(id, d, rows) {
  const s = tab('People', PEOPLE), all = s.getDataRange().getValues(), k = all.findIndex((r, i) => i && r[PEOPLE.length - 1] === id);
  const p = {}; PEOPLE.forEach((h, i) => p[h] = k > 0 ? all[k][i] : '');
  const day = t => new Date(t).toDateString(), where = r => r.ch ? 'Chapter ' + r.ch + ', level ' + r.lv : String(r.w || r.m || '');
  const far = x => { const m = /(\d+)\D+(\d+)/.exec(String(x)); return m ? m[1] * 10 + +m[2] : 0; };
  for (const r of rows) {
    const t = new Date(Number(r.t));
    if (!p['First seen']) p['First seen'] = t;
    if (!p['Last seen'] || day(p['Last seen']) !== day(t)) p['Days played'] = Number(p['Days played'] || 0) + 1;
    p['Last seen'] = t; p.Visits = num(r.v); p['Last thing'] = text(r.ev + (where(r) ? ': ' + where(r) : ''));
    if (r.ev === 'Left') p.Minutes = Math.round((Number(p.Minutes || 0) + Number(r.s || 0) / 60) * 10) / 10;
    if (r.ev === 'Level done') p['Levels done'] = Number(p['Levels done'] || 0) + 1;
    if (r.ev === 'Lost') { p.Losses = Number(p.Losses || 0) + 1; p['Last lost at'] = text(where(r) + (r.ch && r.w ? ', ' + r.w : '')); }
    if ((r.m === 'Campaign' || r.m === 'Casual') && r.ch && far(where(r)) > far(p[r.m])) p[r.m] = where(r);
  }
  Object.assign(p, { Name: text(d.name, 24), Group: text(d.group, 20), Device: text(d.dev), Site: text(d.site), ID: id });
  s.getRange(k > 0 ? k + 1 : s.getLastRow() + 1, 1, 1, PEOPLE.length).setValues([PEOPLE.map(h => p[h])]);
}
