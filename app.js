'use strict';
/* ===========================================================
   Våre fordeler – fase 1
   Medlemsfordeler, avtaler og sparepotensial for husstanden.
   Data lagres lokalt (localStorage) til synkronisering kommer i fase 2.
   =========================================================== */

const STORE_KEY = 'vaare-fordeler-v2';
const LEGACY_KEY = 'vaare-fordeler-v1';

/* ---------------- Ikoner (egne, strektegnede) ---------------- */
const P = (d) => `<path d="${d}"/>`;
const ICONS = {
  home: P('M3 11l9-8 9 8') + P('M5 10v10h14V10'),
  tag: P('M3 12V4h8l10 10-8 8z') + '<circle cx="7.5" cy="7.5" r="1.5"/>',
  file: P('M6 2h9l5 5v15H6z') + P('M14 2v6h6') + P('M9 13h7') + P('M9 17h5'),
  idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/>' + P('M6 16c.6-1.3 1.7-2 3-2s2.4.7 3 2') + P('M14 10h4') + P('M14 13h3'),
  settings: P('M4 6h9') + P('M17 6h3') + P('M4 12h3') + P('M11 12h9') + P('M4 18h11') + P('M19 18h1') + '<circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  search: '<circle cx="11" cy="11" r="7"/>' + P('M20 20l-4-4'),
  star: P('M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z'),
  chevR: P('M9 6l6 6-6 6'),
  chevL: P('M15 5l-7 7 7 7'),
  bank: P('M3 10l9-6 9 6') + P('M5 10v8') + P('M9.5 10v8') + P('M14.5 10v8') + P('M19 10v8') + P('M3 21h18'),
  shield: P('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'),
  car: P('M3 13l2-6h14l2 6v5H3z') + P('M7 18v2') + P('M17 18v2') + '<circle cx="7.5" cy="14.5" r="1"/><circle cx="16.5" cy="14.5" r="1"/>',
  zap: P('M13 2L4 14h7l-1 8 9-12h-7z'),
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/>' + P('M11 18h2'),
  heart: P('M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z'),
  plane: P('M22 2L11 13') + P('M22 2l-7 20-4-9-9-4z'),
  cap: P('M2 9l10-5 10 5-10 5z') + P('M6 11v5c3 2 9 2 12 0v-5'),
  bag: P('M5 8h14l-1 13H6z') + P('M9 8V6a3 3 0 0 1 6 0v2'),
  sparkle: P('M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6'),
  wallet: P('M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3z') + P('M3 7V5a2 2 0 0 1 2-2h11v4') + P('M16 13.5h.01'),
  alert: P('M12 3l10 18H2z') + P('M12 10v5') + P('M12 18h.01'),
  check: P('M5 12l5 5 9-10'),
  x: P('M6 6l12 12M18 6L6 18'),
  plus: P('M12 5v14M5 12h14'),
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/>' + P('M3 10h18M8 3v4M16 3v4'),
  wifi: P('M2 9a15 15 0 0 1 20 0') + P('M5 12.5a10 10 0 0 1 14 0') + P('M8.5 16a5 5 0 0 1 7 0') + P('M12 19.5h.01'),
  tv: '<rect x="2" y="6" width="20" height="13" rx="2"/>' + P('M8 2l4 4 4-4'),
  dumbbell: P('M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12'),
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/>' + P('M7 8h10M7 12h10M7 16h6'),
  paw: '<circle cx="8" cy="7" r="1.5"/><circle cx="16" cy="7" r="1.5"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="19.5" cy="12" r="1.5"/>' + P('M12 12c-3 0-5 3-5 5.5 0 1.5 1.5 2 2.5 2s1.5-.5 2.5-.5 1.5.5 2.5.5 2.5-.5 2.5-2C17 15 15 12 12 12z'),
  cabin: P('M3 11l9-7 9 7') + P('M5 9.5V20h14V9.5') + P('M10 20v-5h4v5'),
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/>' + P('M2 10h20M6 15h4'),
  sofa: P('M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3') + P('M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v6H2z') + P('M5 18v2M19 18v2'),
  pulse: P('M3 12h4l3-8 4 16 3-8h4'),
  baby: '<circle cx="12" cy="8" r="4"/>' + P('M5 21c1-4 3.5-6 7-6s6 2 7 6'),
  piggy: P('M5 11a7 6 0 0 1 12-3h2l-1 3 2 1v3h-2a7 6 0 0 1-3 3v2h-3v-1.5a8 8 0 0 1-2 0V20H7v-2.5A6 6 0 0 1 5 11z') + P('M14 10h.01'),
  link: P('M14 4h6v6') + P('M20 4l-9 9') + P('M18 14v6H4V6h6'),
  clock: '<circle cx="12" cy="12" r="9"/>' + P('M12 7v5l3 3'),
  info: '<circle cx="12" cy="12" r="9"/>' + P('M12 11v6') + P('M12 7.5h.01'),
  trash: P('M4 7h16M9 7V4h6v3') + P('M6 7l1 13h10l1-13'),
  edit: P('M4 20h4L19 9l-4-4L4 16z'),
  users: '<circle cx="9" cy="8" r="3.5"/>' + P('M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6') + P('M16 4.5a3.5 3.5 0 0 1 0 7') + P('M18 14c2.2.6 3.5 2.6 3.5 6'),
  layers: P('M12 3l9 5-9 5-9-5z') + P('M3 13l9 5 9-5')
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------------- Kategorier og avtaletyper ---------------- */
const CATS = {
  bank: { n: 'Bank og lån', i: 'bank' }, forsikring: { n: 'Forsikring', i: 'shield' }, bil: { n: 'Bil', i: 'car' },
  strom: { n: 'Strøm', i: 'zap' }, mobil: { n: 'Mobil og TV', i: 'phone' }, helse: { n: 'Trening og helse', i: 'heart' },
  reise: { n: 'Reise', i: 'plane' }, kurs: { n: 'Kurs', i: 'cap' }, handel: { n: 'Handel', i: 'bag' }, annet: { n: 'Annet', i: 'sparkle' }
};

const GROUPS = {
  lan: { n: 'Lån og sparing', i: 'bank' },
  forsikring: { n: 'Forsikringer', i: 'shield' },
  abonnement: { n: 'Abonnementer', i: 'wifi' },
  kontingent: { n: 'Kontingenter', i: 'idcard' }
};

const FP_B = ['Finansportalen – bank', 'https://www.finansportalen.no/bank/'];
const FP_F = ['Finansportalen – forsikring', 'https://www.finansportalen.no/forsikring/'];
const TELE = ['Telepris.no (Nkom)', 'https://www.telepris.no/'];

// unit: rate = lånerente (lavere er bedre), saverate = innskuddsrente (høyere er bedre), cost = pris (per mnd/år)
const AG_TYPES = {
  boliglan: { n: 'Boliglån', i: 'home', g: 'lan', tags: ['boliglan'], unit: 'rate', cmp: ['Finansportalen – boliglån', 'https://www.finansportalen.no/bank/boliglan/'] },
  sparing: { n: 'Sparekonto', i: 'piggy', g: 'lan', tags: ['sparing'], unit: 'saverate', cmp: FP_B },
  bsu: { n: 'BSU', i: 'piggy', g: 'lan', tags: ['bsu'], unit: 'saverate', cmp: FP_B },
  billan: { n: 'Billån', i: 'car', g: 'lan', tags: ['billan'], unit: 'rate', cmp: FP_B },
  forbrukslan: { n: 'Forbrukslån', i: 'wallet', g: 'lan', tags: ['forbrukslan'], unit: 'rate', cmp: FP_B },
  kredittkort: { n: 'Kredittkort', i: 'card', g: 'lan', tags: ['kredittkort'], unit: 'cost', per: 'aar' },
  innbo: { n: 'Innboforsikring', i: 'sofa', g: 'forsikring', tags: ['innbo'] },
  hus: { n: 'Husforsikring', i: 'home', g: 'forsikring', tags: ['hus'] },
  bilforsikring: { n: 'Bilforsikring', i: 'car', g: 'forsikring', tags: ['bilforsikring'] },
  reise: { n: 'Reiseforsikring', i: 'plane', g: 'forsikring', tags: ['reise'] },
  ulykke: { n: 'Ulykkesforsikring', i: 'pulse', g: 'forsikring', tags: ['ulykke'] },
  liv: { n: 'Liv- og uføreforsikring', i: 'heart', g: 'forsikring', tags: ['liv', 'ufore', 'sykdom'], cmp: null },
  barn: { n: 'Barneforsikring', i: 'baby', g: 'forsikring', tags: ['barn'] },
  dyr: { n: 'Dyreforsikring', i: 'paw', g: 'forsikring', tags: ['dyr'] },
  hytte: { n: 'Hytteforsikring', i: 'cabin', g: 'forsikring', tags: ['hytte'] },
  forsikring_annet: { n: 'Annen forsikring', i: 'shield', g: 'forsikring', tags: [] },
  strom: { n: 'Strøm', i: 'zap', g: 'abonnement', tags: ['strom'], cmp: ['Strømpris.no (Forbrukerrådet)', 'https://www.strompris.no/'] },
  mobil: { n: 'Mobil', i: 'phone', g: 'abonnement', tags: ['mobil'], cmp: TELE },
  internett: { n: 'Internett', i: 'wifi', g: 'abonnement', tags: ['internett'], cmp: TELE },
  tv: { n: 'TV og strømmetjenester', i: 'tv', g: 'abonnement', tags: ['tv', 'strommetjeneste'] },
  trening: { n: 'Trening', i: 'dumbbell', g: 'abonnement', tags: ['trening'] },
  avis: { n: 'Aviser og blader', i: 'news', g: 'abonnement', tags: ['avis'] },
  abonnement_annet: { n: 'Annet abonnement', i: 'layers', g: 'abonnement', tags: [] }
};
for (const t of Object.values(AG_TYPES)) {
  if (t.g === 'forsikring') { t.unit ||= 'cost'; t.per ||= 'aar'; if (t.cmp === undefined) t.cmp = FP_F; }
  if (t.g === 'abonnement') { t.unit ||= 'cost'; t.per ||= 'mnd'; }
}

const PACKS = {
  lan: { n: 'Lån og sparing', i: 'bank', types: ['boliglan', 'sparing', 'bsu', 'billan', 'forbrukslan', 'kredittkort'] },
  forsikring: { n: 'Forsikringer', i: 'shield', types: ['innbo', 'hus', 'bilforsikring', 'reise', 'ulykke', 'liv', 'barn', 'dyr', 'hytte'] },
  abonnement: { n: 'Abonnementer', i: 'wifi', types: ['strom', 'mobil', 'internett', 'tv', 'trening', 'avis'] },
  kontingent: { n: 'Kontingenter', i: 'idcard' }
};

const TIPS = {
  lan: [
    'Hent tilbud fra 2–3 banker. Begynn med bankene foreningene deres har avtale med.',
    'Legg tilbudene inn her, så ser dere forskjellen i kroner.',
    'Vis det beste tilbudet til banken dere har i dag. Mange matcher for å beholde dere.',
    'Sjekk gebyrer og krav, for eksempel om lønnen må gå til banken eller om dere må kjøpe forsikring.'
  ],
  forsikring: [
    'Finn dekningen og egenandelen i polisen dere har.',
    'Be om pris på samme dekning hos medlemsforsikringen.',
    'Dere kan bytte selskap når som helst, ikke bare ved fornyelse. Det nye selskapet sier ofte opp den gamle avtalen for dere.',
    'Si ikke opp selv før den nye forsikringen er bekreftet.'
  ],
  abonnement: [
    'Sjekk når bindingstiden går ut.',
    'Sammenlign på sammenligningstjenesten under.',
    'Ring dagens leverandør og si at dere vurderer å bytte. Det gir ofte bedre pris.'
  ]
};

/* ---------------- Tilstand ---------------- */

function defaultState() {
  return {
    v: 2,
    people: [{ id: 'p1', name: '', birth: '' }, { id: 'p2', name: '', birth: '' }],
    memberships: [],
    customOrgs: [], customBenefits: [], agreements: [],
    favorites: [], used: {}, packsDone: {}, onboarded: false
  };
}

function migrate(old) {
  const s = defaultState();
  s.people = (old.people || s.people).map((p) => ({ id: p.id, name: p.name || '', birth: '' }));
  s.memberships = (old.memberships || []).map((m) => ({ orgId: m.orgId, personIds: m.personIds || [], fee: null, memberNos: {} }));
  s.customOrgs = old.customOrgs || [];
  s.customBenefits = old.customBenefits || [];
  const perOf = { mnd: 'mnd', aar: 'aar' };
  const oldUnits = { kredittkort: 'aar', innbo: 'aar', hus: 'aar', bilforsikring: 'aar', reise: 'aar', ulykke: 'aar', liv: 'aar', dyr: 'aar', hytte: 'aar' };
  s.agreements = (old.agreements || []).filter((a) => AG_TYPES[a.type] || a.type === 'annet').map((a) => {
    const type = a.type === 'annet' ? 'abonnement_annet' : a.type;
    return { ...a, type, per: AG_TYPES[type].unit === 'cost' ? perOf[oldUnits[a.type] || 'mnd'] : undefined, value: a.value ?? null, amount: a.amount ?? null };
  });
  s.onboarded = !!old.onboarded;
  return s;
}

let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.v === 2) return Object.assign(defaultState(), s);
    const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (old && old.v === 1) return migrate(old);
  } catch (e) { /* ignorer ødelagte data */ }
  return defaultState();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); if (window.Sync) Sync.onLocalChange(); }
const hasLocalData = () => state.agreements.length + state.customBenefits.length + state.customOrgs.length > 0;

/* ---------------- Fordelskatalog ----------------
   Ligger i Supabase bak innlogging. En kopi lagres på enheten så appen virker uten nett. */
const CATALOG_KEY = 'vf-catalog';
const EMPTY_CATALOG = { updated: null, orgs: [] };
let CATALOG = (() => { try { return JSON.parse(localStorage.getItem(CATALOG_KEY)) || EMPTY_CATALOG; } catch { return EMPTY_CATALOG; } })();

/**
 * Foreninger som ble lagt inn for hånd (f.eks. mens katalogen manglet) kobles til
 * katalogens forening med samme navn, så fordelene deres vises. Returnerer true ved endring.
 */
function linkCustomOrgs() {
  const key = (s) => norm(s).replace(/[^a-z0-9æøå]/g, '');
  let changed = false;
  for (const c of [...state.customOrgs]) {
    const a = key(c.name);
    if (!a) continue;
    const org = CATALOG.orgs.find((o) => { const b = key(o.name); return a === o.id || a === b || a.includes(b) || b.includes(a) || a.includes(b.replace(/et$/, '')); });
    if (!org) continue;
    const mine = state.memberships.find((m) => m.orgId === c.id);
    const theirs = state.memberships.find((m) => m.orgId === org.id);
    if (mine && theirs) {
      theirs.personIds = [...new Set([...(theirs.personIds || []), ...(mine.personIds || [])])];
      if (theirs.fee == null) theirs.fee = mine.fee;
      theirs.memberNos = { ...(mine.memberNos || {}), ...(theirs.memberNos || {}) };
      state.memberships = state.memberships.filter((m) => m !== mine);
    } else if (mine) mine.orgId = org.id;
    for (const b of state.customBenefits) if (b.orgId === c.id) b.orgId = org.id;
    state.customOrgs = state.customOrgs.filter((o) => o !== c);
    changed = true;
  }
  if (changed) save();
  return changed;
}

async function refreshCatalog() {
  try {
    const row = await Sync.fetchCatalog();
    if (!row?.data?.orgs) return Sync.user ? 'Fant ingen fordeler – er kontoen med i en husstand?' : 'Ikke innlogget';
    const changed = JSON.stringify(row.data) !== JSON.stringify(CATALOG);
    CATALOG = row.data;
    localStorage.setItem(CATALOG_KEY, JSON.stringify(CATALOG));
    const linked = linkCustomOrgs();
    if (changed || linked) refreshFromRemote();
    return null;
  } catch (e) { return e?.message || 'Ukjent feil'; /* beholder katalogen som er lagret på enheten */ }
}
function clearCatalog() { CATALOG = EMPTY_CATALOG; localStorage.removeItem(CATALOG_KEY); }
const catalogDate = () => CATALOG.updated ? fmtDate(CATALOG.updated) : 'ikke hentet ennå';

/* ---------------- Hjelpere ---------------- */

const $view = document.getElementById('view');
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const isNum = (n) => typeof n === 'number' && isFinite(n);
const num = (s) => {
  const t = String(s ?? '').replace(/[\s ]/g, '').replace(',', '.');
  if (!t) return null;
  const n = Number(t); return isFinite(n) ? n : null;
};
const numStr = (v) => isNum(v) ? String(v).replace('.', ',') : '';
const kr = (n) => Math.round(n).toLocaleString('nb-NO') + ' kr';
const pct = (n) => n.toLocaleString('nb-NO', { maximumFractionDigits: 2 }) + ' %';
const safeUrl = (u) => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const provMatch = (a, b) => { const x = norm(a), y = norm(b); return !!x && !!y && (x.includes(y) || y.includes(x)); };
const fmtDate = (d) => new Date(d).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric' });
const field = (label, inner) => `<label class="field"><span>${label}</span>${inner}</label>`;
const seg = (name, val, label, cur) => `<label><input type="radio" name="${name}" value="${val}" ${cur === val ? 'checked' : ''}><span>${label}</span></label>`;

function allOrgs() { return [...CATALOG.orgs, ...state.customOrgs.map((o) => ({ ...o, custom: true, benefits: [] }))]; }
function orgById(id) { return allOrgs().find((o) => o.id === id); }
function membership(orgId) { return state.memberships.find((m) => m.orgId === orgId); }
function person(id) { return state.people.find((p) => p.id === id); }
function personName(id) { return id === 'felles' || !id ? 'Felles' : (person(id)?.name || 'Ukjent'); }
function names() { return state.people.map((p) => p.name).filter(Boolean); }
function memberNames(orgId) { return (membership(orgId)?.personIds || []).map(personName); }
function viaText(orgId) { const n = memberNames(orgId); return (orgById(orgId)?.name || '') + (n.length ? ' · ' + n.join(' og ') : ''); }

function age(p) {
  if (!p?.birth) return null;
  const [y, m] = p.birth.split('-').map(Number);
  const now = new Date();
  return now.getFullYear() - y - (now.getMonth() + 1 < m ? 1 : 0);
}
/** Oppfyller noen av medlemmene aldersgrensen? true / false / null (ukjent). */
function ageOk(maxAge, orgId) {
  const ids = membership(orgId)?.personIds?.length ? membership(orgId).personIds : state.people.map((p) => p.id);
  const ages = ids.map((id) => age(person(id)));
  if (ages.some((a) => a !== null && a < maxAge)) return true;
  if (ages.every((a) => a !== null)) return false;
  return null;
}

/* ---------------- Fordeler ---------------- */

function availableBenefits() {
  const out = [];
  for (const m of state.memberships) {
    const org = orgById(m.orgId);
    if (org) for (const b of org.benefits) out.push({ ...b, orgId: org.id });
  }
  for (const b of state.customBenefits) if (membership(b.orgId)) out.push({ ...b, custom: true });
  const today = new Date().toISOString().slice(0, 10);
  return out.filter((b) => !b.expires || b.expires >= today);
}
function benefitById(id) { return availableBenefits().find((b) => b.id === id); }
function relevantBenefitIds() {
  const tags = new Set(state.agreements.flatMap((a) => AG_TYPES[a.type].tags));
  return new Set(availableBenefits().filter((b) => (b.tags || []).some((t) => tags.has(t)) || state.favorites.includes(b.id) || state.used[b.id]).map((b) => b.id));
}
function matchingBenefits(ag) {
  const t = AG_TYPES[ag.type];
  return availableBenefits().filter((b) => (b.tags || []).some((x) => t.tags.includes(x)));
}

/* ---------------- Avtaler og sparing ---------------- */

const toYear = (v, per) => per === 'mnd' ? v * 12 : v;
function agYearly(ag) { return AG_TYPES[ag.type].unit === 'cost' && isNum(ag.value) ? toYear(ag.value, ag.per || AG_TYPES[ag.type].per) : null; }
function priceText(ag, v = ag.value, per = ag.per) {
  const t = AG_TYPES[ag.type];
  if (!isNum(v)) return '';
  if (t.unit !== 'cost') return pct(v) + ' rente';
  return kr(v) + ((per || t.per) === 'mnd' ? '/mnd' : '/år');
}

/** Sparing per år mot en alternativ verdi. */
function savingVs(ag, value, per) {
  const t = AG_TYPES[ag.type];
  if (!isNum(ag.value) || !isNum(value)) return null;
  if (t.unit === 'rate') return isNum(ag.amount) ? (ag.value - value) / 100 * ag.amount : null;
  if (t.unit === 'saverate') return isNum(ag.amount) ? (value - ag.value) / 100 * ag.amount : null;
  return agYearly(ag) - toYear(value, per || ag.per || t.per);
}

/** Estimat fra en medlemsfordel. sure = sikker (faste tall, vilkår oppfylt). */
function benefitEstimate(ag, b) {
  const e = b.estimate; const t = AG_TYPES[ag.type];
  if (!e || !isNum(ag.value)) return null;
  if (e.onlyIf && !provMatch(ag.provider, e.onlyIf)) return null;
  const ok = e.maxAge ? ageOk(e.maxAge, b.orgId) : true;
  if (ok === false) return null;
  let r = null;
  if (e.kind === 'pct' && t.unit === 'cost' && !ag.discountApplied) r = { saving: agYearly(ag) * e.pct / 100, text: (e.upTo ? 'Inntil ' : '') + e.pct + ' % rabatt', sure: !e.upTo };
  else if (e.kind === 'fixedYear' && t.unit === 'cost') r = { saving: agYearly(ag) - e.kr, text: kr(e.kr) + '/år', sure: true };
  else if (e.kind === 'rate' && t.unit === 'rate') r = { saving: savingVs(ag, e.rate), text: pct(e.rate) + ' rente', sure: false };
  else if (e.kind === 'saverate' && t.unit === 'saverate') r = { saving: savingVs(ag, e.rate), text: pct(e.rate) + ' rente', sure: false };
  if (!r || !isNum(r.saving)) return null;
  if (ok === null) r.sure = false;
  r.note = e.label || (r.sure ? 'Fast pris eller rabatt' : 'Avhenger av vilkår');
  if (e.maxAge) r.note += ` · under ${e.maxAge} år`;
  return r;
}

function options(ag) {
  const dis = ag.dismissed || [];
  const out = [];
  for (const b of matchingBenefits(ag)) {
    const est = benefitEstimate(ag, b);
    if (est) out.push({ key: 'b:' + b.id, kind: 'benefit', name: b.partner, org: orgById(b.orgId)?.name, benefitId: b.id, ...est });
  }
  for (const q of ag.quotes || []) {
    const s = savingVs(ag, q.value, q.per);
    out.push({ key: 'q:' + q.id, kind: 'quote', name: q.provider, text: priceText(ag, q.value, q.per), note: q.note || 'Eget tilbud', sure: true, saving: s, quoteId: q.id });
  }
  for (const o of out) o.dismissed = dis.includes(o.key);
  return out.sort((a, b) => (b.saving ?? -1e12) - (a.saving ?? -1e12));
}

function analyse(ag) {
  const opts = options(ag);
  const active = opts.filter((o) => !o.dismissed && isNum(o.saving) && o.saving > 0);
  const bestSure = Math.max(0, ...active.filter((o) => o.sure).map((o) => o.saving));
  const best = active[0] || null;
  const bestAny = best ? best.saving : 0;
  return { opts, best, bestSure, bestAny, extra: Math.max(0, bestAny - bestSure) };
}

function totals() {
  let sure = 0, possible = 0, loans = 0;
  const byGroup = { lan: 0, forsikring: 0, abonnement: 0, kontingent: 0 };
  const count = { lan: 0, forsikring: 0, abonnement: 0, kontingent: 0 };
  for (const ag of state.agreements) {
    const a = analyse(ag);
    sure += a.bestSure; possible += a.extra;
    const g = AG_TYPES[ag.type].g;
    count[g]++;
    const y = agYearly(ag); if (isNum(y)) byGroup[g] += y;
    if (AG_TYPES[ag.type].unit === 'rate' && isNum(ag.amount)) loans += ag.amount;
  }
  for (const m of state.memberships) { count.kontingent++; if (isNum(m.fee)) byGroup.kontingent += m.fee; }
  return { sure, possible, loans, byGroup, count };
}

function warnings() {
  const out = [];
  const ags = state.agreements;
  const reise = ags.filter((a) => a.type === 'reise');
  const kortMedReise = ags.filter((a) => a.type === 'kredittkort' && a.travelIns);
  if (reise.length && kortMedReise.length) {
    out.push({ i: 'alert', href: '#avtale/' + reise[0].id, title: 'Mulig dobbel reiseforsikring',
      text: `${kortMedReise[0].provider}-kortet har reiseforsikring, og dere har også ${reise[0].provider}.` });
  }
  const seen = {};
  for (const a of ags) if (AG_TYPES[a.type].g === 'forsikring' && !a.type.endsWith('_annet')) (seen[a.type] ||= []).push(a);
  for (const [type, list] of Object.entries(seen)) if (list.length > 1) {
    out.push({ i: 'alert', href: '#avtaler', title: `${list.length} ${AG_TYPES[type].n.toLowerCase()}er`, text: 'Er dere dobbeltforsikret? ' + list.map((a) => a.provider).join(' og ') });
  }
  const now = Date.now();
  for (const a of ags) if (a.renewal) {
    const d = (new Date(a.renewal) - now) / 864e5;
    if (d >= -1 && d <= 60) out.push({ i: 'calendar', href: '#avtale/' + a.id, title: `${AG_TYPES[a.type].n} ${AG_TYPES[a.type].g === 'abonnement' ? 'kan sies opp' : 'fornyes'} ${fmtDate(a.renewal)}`, text: `${a.provider} – en god anledning til å sammenligne.`, info: true });
  }
  const missing = ags.filter((a) => !isNum(a.value) || (AG_TYPES[a.type].unit !== 'cost' && !isNum(a.amount)));
  if (missing.length) out.push({ i: 'info', href: '#avtale/' + missing[0].id, title: `${missing.length} avtale${missing.length > 1 ? 'r' : ''} mangler tall`, text: 'Legg inn pris, rente eller beløp for å sammenligne.', info: true });
  return out;
}

/* ---------------- Ruting og ramme ---------------- */

const ui = { q: '', filter: 'alle', org: '', acts: {}, ob: 0, pk: null, focusSearch: false, authMode: 'login', pendingRender: false };
const TABS = [['hjem', 'home', 'Hjem'], ['fordeler', 'tag', 'Fordeler'], ['avtaler', 'file', 'Avtaler'], ['medlemskap', 'idcard', 'Medlemskap']];
document.getElementById('tabbar').innerHTML = TABS.map(([k, i, n]) => `<a href="#${k}" data-tab="${k}">${ic(i, 24)}${n}</a>`).join('');
document.getElementById('backBtn').innerHTML = ic('chevL', 26);

function setChrome(title, tab, opts = {}) {
  document.getElementById('title').textContent = title;
  document.title = title ? title + ' – Våre fordeler' : 'Våre fordeler';
  const bb = document.getElementById('backBtn');
  bb.hidden = !opts.back;
  bb.onclick = () => (opts.back === true ? history.back() : (location.hash = opts.back));
  const ab = document.getElementById('actionBtn');
  ab.hidden = !opts.action;
  ab.onclick = null; ab.style.color = '';
  if (opts.action) { ab.href = opts.action.href; ab.innerHTML = ic(opts.action.icon, 24); ab.setAttribute('aria-label', opts.action.label); }
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  document.getElementById('tabbar').style.display = opts.noTabs ? 'none' : '';
  ui.acts = {};
}

$view.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !$view.contains(el)) return;
  const fn = ui.acts[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el); }
});

function toast(msg, undo) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span>${h(msg)}</span>${undo ? '<button type="button">Angre</button>' : ''}`;
  el.classList.add('show');
  clearTimeout(toast.t);
  if (undo) el.querySelector('button').onclick = () => { undo(); el.classList.remove('show'); };
  toast.t = setTimeout(() => el.classList.remove('show'), 4000);
}

const VIEWS = {};
function route(keepScroll) {
  const [name, ...rest] = location.hash.replace(/^#/, '').split('/');
  const arg = rest.length ? decodeURIComponent(rest.join('/')) : undefined;
  const loggedIn = !!(Sync.user && Sync.household);
  if (!loggedIn && name !== 'konto') { location.replace('#konto'); return; }
  if (loggedIn && !state.onboarded && name !== 'start' && name !== 'konto') { location.replace('#start'); return; }
  ui.pendingRender = false;
  const y = window.scrollY;
  (VIEWS[name] || VIEWS.hjem)(arg);
  window.scrollTo(0, keepScroll === true ? y : 0);
}
window.addEventListener('hashchange', () => route());

/** Tegn visningen på nytt etter endringer fra samboer – men ikke midt i utfylling av et skjema. */
function refreshFromRemote() {
  const a = document.activeElement;
  const busyTyping = a && $view.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
  const inFlow = /^#(start|pakke)/.test(location.hash);
  if (busyTyping || inFlow) { ui.pendingRender = true; return; }
  route(true);
}
$view.addEventListener('focusout', () => { if (ui.pendingRender) setTimeout(() => { if (ui.pendingRender) refreshFromRemote(); }, 300); });

function syncStatusText(s = Sync.status) {
  const t = s.at ? s.at.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' }) : '';
  return {
    ok: 'Synkronisert' + (t ? ' kl. ' + t : ''), syncing: 'Synkroniserer …',
    offline: 'Ingen nett – endringer sendes når du er på nett igjen', error: 'Feil: ' + s.error,
    loggedOut: 'Ikke innlogget', noHousehold: 'Innlogget, men ikke koblet til en husstand', idle: ''
  }[s.state] || '';
}

/* ================= Hjem ================= */

VIEWS.hjem = function () {
  setChrome('Hjem', 'hjem', { action: { icon: 'settings', href: '#innstillinger', label: 'Innstillinger' } });
  const t = totals();
  const warn = warnings();
  const sugg = state.agreements.map((ag) => ({ ag, a: analyse(ag) })).filter((x) => x.a.best).sort((x, y) => y.a.bestAny - x.a.bestAny);
  const packs = Object.entries(PACKS).filter(([k]) => !state.packsDone[k]);
  const n = names();
  const benefits = availableBenefits();
  const memberOrgs = state.memberships.map((m) => orgById(m.orgId)).filter((o) => o && benefits.some((b) => b.orgId === o.id));
  const rel = relevantBenefitIds();
  // Fordeler med konkrete tall (prosent, kroner, øre) – de som passer avtalene deres først
  const highlights = benefits.filter((b) => /\d/.test(b.value))
    .sort((a, b) => (rel.has(b.id) - rel.has(a.id)) || ((b.estimate ? 1 : 0) - (a.estimate ? 1 : 0)))
    .slice(0, 6);

  $view.innerHTML = `
    ${n.length ? `<p class="greet">Hei, ${h(n.join(' og '))}</p>` : ''}
    <button class="searchbox" data-act="search">${ic('search', 20)} Har vi rabatt på …?</button>

    ${!CATALOG.orgs.length ? `<div class="card" style="border:1px solid var(--warn)">
      <div class="head"><span class="ico warn">${ic('alert')}</span>
        <div class="grow"><h2>Fordelene er ikke lastet</h2><small>Fordelskatalogen ble ikke funnet i databasen.</small></div></div>
      <div class="actions"><button class="btn secondary" data-act="reloadCat">Prøv igjen</button></div></div>` : ''}

    <div class="card hero">
      ${state.agreements.length ? `
        <small>Dere kan spare</small>
        <div class="amount">${kr(t.sure)}<span>per år</span></div>
        <p>${t.possible > 0 ? `+ inntil ${kr(t.possible)} til hvis vilkårene passer` : t.sure > 0 ? 'Basert på faste priser og tilbud dere har lagt inn.' : 'Ingen billigere alternativer funnet ennå. Legg inn tilbud dere får.'}</p>`
      : `<small>Kom i gang</small>
        <div class="amount" style="font-size:1.6rem">Hva kan dere spare?</div>
        <p>Svar på noen korte spørsmål om avtalene deres, så regner appen ut sparepotensialet.</p>
        <a class="btn" href="#pakke/lan">Start med lån og sparing</a>`}
    </div>

    ${sugg.length ? `<div class="sec"><h2>Forslag</h2><span>${sugg.length}</span></div>
      ${sugg.map(({ ag, a }) => `
        <div class="card sugg">
          <a class="li" href="#avtale/${ag.id}" style="cursor:pointer">
            <span class="ico good">${ic(AG_TYPES[ag.type].i)}</span>
            <span class="grow"><b>${h(AG_TYPES[ag.type].n)}</b><small>${h(ag.provider)} → ${h(a.best.name)}${a.best.org ? ' (' + h(a.best.org) + ')' : ''}</small></span>
            <span class="end"><b class="green">${kr(a.best.saving)}</b><small>per år</small></span>
          </a>
          <div class="foot">
            <span class="tag ${a.best.sure ? 'sure' : 'maybe'}">${a.best.sure ? 'Sikker' : 'Mulig'}</span>
            <span class="note grow">${h(a.best.note)}</span>
            <button class="linkbtn" data-act="dismiss" data-ag="${ag.id}" data-key="${h(a.best.key)}">Ikke aktuelt</button>
          </div>
        </div>`).join('')}` : ''}

    ${warn.length ? `<div class="sec"><h2>Bør sjekkes</h2></div><div class="list">
      ${warn.map((w) => `<a class="li" href="${w.href}"><span class="ico ${w.info ? '' : 'warn'}">${ic(w.i)}</span>
        <span class="grow"><b>${h(w.title)}</b><small>${h(w.text)}</small></span>${ic('chevR', 18).replace('class="ic"', 'class="ic chev"')}</a>`).join('')}</div>` : ''}

    ${CATALOG.orgs.length && !state.memberships.length ? `<div class="sec"><h2>Hvor er dere medlem?</h2></div>
      <p class="hint" style="margin-top:0">Trykk på foreningene dere er med i, så vises fordelene deres her.</p>
      <div class="list">${CATALOG.orgs.map((o) => `<button class="li" data-act="joinOrg" data-id="${o.id}"><span class="ico">${ic('plus')}</span>
        <span class="grow"><b>${h(o.name)}</b><small>${o.benefits.length} fordeler</small></span>${chev()}</button>`).join('')}</div>` : ''}

    ${memberOrgs.length && benefits.length ? `<div class="sec"><h2>Fordeler dere har</h2><a href="#fordeler">Se alle ${benefits.length}</a></div>
      <div class="list">${memberOrgs.map((o) => {
        const cnt = benefits.filter((b) => b.orgId === o.id).length;
        return `<button class="li" data-act="seeOrg" data-id="${o.id}"><span class="ico">${ic('idcard')}</span>
          <span class="grow"><b>${h(o.name)}</b><small>${h(memberNames(o.id).join(' og ') || 'Medlem')}</small></span>
          <span class="end"><b>${cnt}</b><small>fordeler</small></span>${chev()}</button>`;
      }).join('')}</div>
      ${highlights.length ? `<div class="sec"><h2>${rel.size ? 'Verdt å sjekke for dere' : 'Verdt å vite'}</h2></div>
        <div class="list">${highlights.map(benefitRow).join('')}</div>` : ''}` : ''}

    ${packs.length ? `<div class="sec"><h2>Fyll ut oversikten</h2><span>${4 - packs.length} av 4</span></div><div class="list">
      ${packs.map(([k, p]) => `<a class="li" href="#pakke/${k}"><span class="ico">${ic(p.i)}</span>
        <span class="grow"><b>${p.n}</b><small>${k === 'kontingent' ? 'Hva koster medlemskapene?' : 'Hvilke har dere? Ca. 1 minutt'}</small></span>${chev()}</a>`).join('')}</div>` : ''}

    ${!Sync.household ? `<div class="sec"><h2>Del med samboer</h2></div><div class="list">
      <a class="li" href="#konto"><span class="ico">${ic('users')}</span>
        <span class="grow"><b>Logg inn og del oversikten</b><small>Endringer synes på begge telefonene</small></span>${chev()}</a></div>` : ''}

    <div class="sec"><h2>Dette betaler dere</h2><a href="#avtaler">Alle avtaler</a></div>
    <div class="list">
      ${['forsikring', 'abonnement', 'kontingent'].map((g) => `<a class="li" href="${g === 'kontingent' ? '#medlemskap' : '#avtaler'}">
        <span class="ico">${ic(GROUPS[g].i)}</span>
        <span class="grow"><b>${GROUPS[g].n}</b><small>${t.count[g]} ${g === 'kontingent' ? 'medlemskap' : t.count[g] === 1 ? 'avtale' : 'avtaler'}</small></span>
        <span class="end"><b>${kr(t.byGroup[g])}</b><small>per år</small></span></a>`).join('')}
      <a class="li" href="#avtaler"><span class="ico">${ic('bank')}</span>
        <span class="grow"><b>Lån</b><small>${state.agreements.filter((a) => AG_TYPES[a.type].unit === 'rate').length} lån</small></span>
        <span class="end"><b>${kr(t.loans)}</b><small>restgjeld</small></span></a>
    </div>
  `;
  ui.acts.search = () => { ui.focusSearch = true; location.hash = '#fordeler'; };
  ui.acts.joinOrg = (el) => { if (!membership(el.dataset.id)) { state.memberships.push({ orgId: el.dataset.id, personIds: [], fee: null, memberNos: {} }); save(); } location.hash = '#forening/' + el.dataset.id; };
  ui.acts.seeOrg = (el) => { ui.org = el.dataset.id; ui.filter = 'alle'; ui.q = ''; location.hash = '#fordeler'; };
  ui.acts.reloadCat = async () => { const err = await refreshCatalog(); if (err || !CATALOG.orgs.length) toast('Kunne ikke hente fordeler: ' + (err || 'tom katalog')); else VIEWS.hjem(); };
  ui.acts.dismiss = (el) => {
    const ag = state.agreements.find((a) => a.id === el.dataset.ag);
    (ag.dismissed ||= []).push(el.dataset.key); save(); VIEWS.hjem();
    toast('Fjernet fra forslagene', () => { ag.dismissed = ag.dismissed.filter((k) => k !== el.dataset.key); save(); VIEWS.hjem(); });
  };
};
const chev = () => ic('chevR', 18).replace('class="ic"', 'class="ic chev"');

/* ================= Fordeler ================= */

VIEWS.fordeler = function () {
  setChrome('Fordeler', 'fordeler', { action: { icon: 'plus', href: '#ny-fordel', label: 'Legg til fordel' } });
  const all = availableBenefits();
  const cats = Object.keys(CATS).filter((c) => all.some((b) => b.cat === c));
  const orgs = state.memberships.map((m) => orgById(m.orgId)).filter((o) => o && all.some((b) => b.orgId === o.id));
  const chip = (key, label, icon) => `<button class="chip ${ui.filter === key ? 'active' : ''}" data-act="filter" data-k="${key}">${icon ? ic(icon, 16) : ''}${label}</button>`;
  $view.innerHTML = `
    <div class="search">${ic('search', 20)}<input id="q" type="search" placeholder="Søk – hotell, forsikring, SATS …" value="${h(ui.q)}" autocomplete="off"></div>
    <div class="chips">
      ${chip('alle', 'Alle')}${chip('rel', 'For dere')}${chip('fav', 'Favoritter', 'star')}
      ${cats.map((c) => chip(c, CATS[c].n, CATS[c].i)).join('')}
    </div>
    ${orgs.length > 1 ? `<div class="chips sub">
      <button class="chip ${ui.org ? '' : 'active'}" data-act="org" data-k="">Alle foreninger</button>
      ${orgs.map((o) => `<button class="chip ${ui.org === o.id ? 'active' : ''}" data-act="org" data-k="${o.id}">${h(o.name)}</button>`).join('')}
    </div>` : ''}
    <div id="list"></div>
    <p class="hint">Fordelene ble hentet fra foreningenes nettsider ${catalogDate()}. Sjekk vilkårene hos leverandøren.</p>
  `;
  const renderList = () => {
    const q = norm(ui.q);
    const rel = ui.filter === 'rel' ? relevantBenefitIds() : null;
    const list = all
      .filter((b) => !ui.org || b.orgId === ui.org)
      .filter((b) => ui.filter === 'alle' || (ui.filter === 'fav' ? state.favorites.includes(b.id) : ui.filter === 'rel' ? rel.has(b.id) : b.cat === ui.filter))
      .filter((b) => !q || norm([b.title, b.partner, b.summary, b.value, (b.tags || []).join(' '), orgById(b.orgId)?.name, CATS[b.cat]?.n].join(' ')).includes(q));
    document.getElementById('list').innerHTML = list.length
      ? `<p class="count">${list.length} ${list.length === 1 ? 'fordel' : 'fordeler'}</p><div class="list">${list.map(benefitRow).join('')}</div>`
      : `<div class="empty"><div class="ico lg">${ic(ui.filter === 'fav' ? 'star' : 'search', 26)}</div>${
          ui.filter === 'fav' ? 'Ingen favoritter ennå. Trykk på stjernen på en fordel.' :
          ui.filter === 'rel' ? 'Legg inn avtaler, så vises fordelene som passer dere her.' :
          !CATALOG.orgs.length ? 'Fordelskatalogen er ikke lastet.<br><button class="btn secondary small" data-act="reloadCat" style="margin-top:12px">Prøv igjen</button>' :
          state.memberships.length ? 'Ingen treff.' : 'Legg inn medlemskap for å se fordeler.'}</div>`;
  };
  const inp = document.getElementById('q');
  inp.addEventListener('input', () => { ui.q = inp.value; renderList(); });
  if (ui.focusSearch) { ui.focusSearch = false; setTimeout(() => inp.focus(), 50); }
  ui.acts.filter = (el) => { ui.filter = el.dataset.k; VIEWS.fordeler(); };
  ui.acts.org = (el) => { ui.org = el.dataset.k; VIEWS.fordeler(); };
  ui.acts.reloadCat = async () => { const err = await refreshCatalog(); if (err || !CATALOG.orgs.length) toast('Kunne ikke hente fordeler: ' + (err || 'tom katalog')); else VIEWS.fordeler(); };
  renderList();
};

function benefitRow(b) {
  const fav = state.favorites.includes(b.id);
  return `<a class="li" href="#fordel/${encodeURIComponent(b.id)}">
    <span class="ico">${ic(CATS[b.cat]?.i || 'sparkle')}</span>
    <span class="grow"><b>${fav ? '★ ' : ''}${h(b.title)}</b><small>${h(b.partner)} · ${h(orgById(b.orgId)?.name)}</small></span>
    <span class="tag">${h(b.value)}</span></a>`;
}

VIEWS.fordel = function (id) {
  const b = benefitById(id);
  if (!b) { location.hash = '#fordeler'; return; }
  const org = orgById(b.orgId);
  const m = membership(b.orgId);
  const fav = state.favorites.includes(b.id);
  const used = state.used[b.id];
  const related = state.agreements.filter((ag) => (b.tags || []).some((t) => AG_TYPES[ag.type].tags.includes(t)));
  const url = safeUrl(b.url);
  const nums = (m?.personIds || []).filter((pid) => m.memberNos?.[pid]).map((pid) => `${h(personName(pid))}: <b>${h(m.memberNos[pid])}</b>`);
  let ageLine = '';
  if (b.ageBonus) {
    const ok = ageOk(b.ageBonus.max, b.orgId);
    ageLine = `<p><span class="tag ${ok ? 'sure' : ok === false ? 'plain' : 'maybe'}">Under ${b.ageBonus.max} år</span> ${h(b.ageBonus.text)}${ok === true ? ' – gjelder dere.' : ok === false ? ' – gjelder ikke dere.' : '. Legg inn fødselsdato for å sjekke.'}</p>`;
  }
  setChrome(org?.name || 'Fordel', 'fordeler', { back: true, action: { icon: 'star', href: '#', label: 'Favoritt' } });
  const ab = document.getElementById('actionBtn');
  ab.style.color = fav ? '#e0a800' : '';
  ab.querySelector('svg').setAttribute('fill', fav ? 'currentColor' : 'none');
  ab.onclick = (e) => {
    e.preventDefault();
    state.favorites = fav ? state.favorites.filter((x) => x !== b.id) : [...state.favorites, b.id];
    save(); toast(fav ? 'Fjernet fra favoritter' : 'Lagt til i favoritter'); VIEWS.fordel(id);
  };

  $view.innerHTML = `
    <div class="card">
      <div class="head"><span class="ico lg">${ic(CATS[b.cat]?.i || 'sparkle', 26)}</span>
        <div class="grow"><h2>${h(b.title)}</h2><small>${h(b.partner)}</small></div></div>
      <div class="bigval">${h(b.value)}</div>
      <p>${h(b.summary)}</p>
      ${b.conditions ? `<p><b>Vilkår:</b> ${h(b.conditions)}</p>` : ''}
      ${ageLine}
      <p class="note">Via ${h(viaText(b.orgId))}</p>
      ${url ? `<a class="btn block" href="${h(url)}" target="_blank" rel="noopener">Åpne tilbudet ${ic('link', 18)}</a>` : ''}
    </div>

    ${org?.howTo || nums.length ? `<div class="card"><h2>Slik bruker du den</h2>
      ${org?.howTo ? `<p>${h(org.howTo)}</p>` : ''}
      ${nums.length ? `<p>Medlemsnummer – ${nums.join(' · ')}</p>` : m ? `<p class="note"><a href="#forening/${org.id}">Legg inn medlemsnummer</a> så har dere det for hånden.</p>` : ''}
    </div>` : ''}

    <div class="card">
      <label class="check"><input type="checkbox" data-act="used" ${used ? 'checked' : ''}>
        <span>Vi bruker denne<small>Telles med når appen regner ut om medlemskapet lønner seg</small></span></label>
      ${used ? field('Omtrent hvor mye sparer dere per år? (kr)', `<input id="usedVal" inputmode="numeric" value="${numStr(used.value)}" placeholder="F.eks. 1200">`) : ''}
    </div>

    ${related.length ? `<div class="sec"><h2>Gjelder avtalene deres</h2></div><div class="list">
      ${related.map((ag) => agreementRow(ag)).join('')}</div>` : ''}
    ${b.custom ? `<button class="btn block danger" data-act="delBenefit">${ic('trash', 18)} Slett fordelen</button>` : ''}
  `;
  ui.acts.used = (el) => {
    if (state.used[b.id]) delete state.used[b.id]; else state.used[b.id] = { value: null };
    save(); VIEWS.fordel(id);
  };
  const uv = document.getElementById('usedVal');
  if (uv) uv.addEventListener('change', () => { state.used[b.id].value = num(uv.value); save(); toast('Lagret'); });
  ui.acts.delBenefit = () => {
    if (!confirm('Slette denne fordelen?')) return;
    state.customBenefits = state.customBenefits.filter((x) => x.id !== b.id); save(); location.hash = '#fordeler';
  };
};

VIEWS['ny-fordel'] = function () {
  setChrome('Ny fordel', 'fordeler', { back: '#fordeler' });
  const orgs = state.memberships.map((m) => orgById(m.orgId)).filter(Boolean);
  if (!orgs.length) { $view.innerHTML = '<div class="empty">Legg til et medlemskap først.</div>'; return; }
  $view.innerHTML = `<form class="card" id="bForm">
    ${field('Forening eller kundeklubb', `<select name="orgId">${orgs.map((o) => `<option value="${o.id}">${h(o.name)}</option>`).join('')}</select>`)}
    ${field('Hva er fordelen?', '<input name="title" required placeholder="F.eks. Rabatt på hotell">')}
    ${field('Hos hvem?', '<input name="partner" required placeholder="F.eks. Scandic">')}
    <div class="row2">${field('Verdi', '<input name="value" placeholder="F.eks. 15 %">')}${field('Rabatt i % (for utregning)', '<input name="pct" inputmode="decimal" placeholder="Valgfritt">')}</div>
    ${field('Kategori', `<select name="cat">${Object.entries(CATS).map(([k, c]) => `<option value="${k}">${c.n}</option>`).join('')}</select>`)}
    ${field('Gjelder en type avtale?', `<select name="agType"><option value="">Nei</option>${Object.entries(AG_TYPES).filter(([k]) => !k.endsWith('_annet')).map(([k, t]) => `<option value="${k}">${h(t.n)}</option>`).join('')}</select>`)}
    ${field('Beskrivelse', '<textarea name="summary" rows="3"></textarea>')}
    ${field('Lenke', '<input name="url" type="url" placeholder="https://">')}
    <div class="actions"><button class="btn" type="submit">Lagre</button></div>
  </form>`;
  document.getElementById('bForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const agType = f.get('agType');
    const p = num(f.get('pct'));
    const b = {
      id: 'egen-' + uid(), orgId: f.get('orgId'), title: f.get('title').trim(), partner: f.get('partner').trim(),
      value: f.get('value').trim() || (isNum(p) ? p + ' %' : 'Fordel'),
      cat: agType ? ({ lan: 'bank', forsikring: 'forsikring', abonnement: 'mobil' }[AG_TYPES[agType].g]) : f.get('cat'),
      tags: agType ? AG_TYPES[agType].tags : [], summary: f.get('summary').trim(), url: safeUrl(f.get('url'))
    };
    if (agType && isNum(p) && p > 0) b.estimate = { kind: 'pct', pct: p };
    state.customBenefits.push(b); save(); toast('Fordelen er lagt til');
    location.hash = '#fordel/' + encodeURIComponent(b.id);
  });
};

/* ================= Avtaler ================= */

function agreementRow(ag) {
  const a = analyse(ag);
  const t = AG_TYPES[ag.type];
  const sub = [t.n, ag.person && ag.person !== 'felles' ? personName(ag.person) : ''].filter(Boolean).join(' · ');
  return `<a class="li" href="#avtale/${ag.id}">
    <span class="ico">${ic(t.i)}</span>
    <span class="grow"><b>${h(ag.provider || t.n)}</b><small>${h(sub)}</small></span>
    <span class="end"><b>${h(priceText(ag)) || '–'}</b>${a.bestAny > 0 ? `<small class="green">Spar ${kr(a.bestAny)}/år</small>` : isNum(ag.amount) ? `<small>${kr(ag.amount)}</small>` : ''}</span></a>`;
}

VIEWS.avtaler = function () {
  setChrome('Avtaler', 'avtaler', { action: { icon: 'plus', href: '#ny-avtale', label: 'Ny avtale' } });
  const t = totals();
  $view.innerHTML = ['lan', 'forsikring', 'abonnement'].map((g) => {
    const list = state.agreements.filter((a) => AG_TYPES[a.type].g === g);
    const right = g === 'lan' ? (t.loans ? kr(t.loans) + ' i lån' : '') : t.byGroup[g] ? kr(t.byGroup[g]) + '/år' : '';
    return `<div class="sec"><h2>${GROUPS[g].n}</h2><span>${right}</span></div>
      <div class="list">${list.map(agreementRow).join('')}
        <a class="li" href="#pakke/${g}"><span class="ico">${ic('plus')}</span><span class="grow"><b style="color:var(--brand)">${list.length ? 'Legg til flere' : 'Legg inn ' + GROUPS[g].n.toLowerCase()}</b></span></a>
      </div>`;
  }).join('') + `
    <div class="sec"><h2>Kontingenter</h2><span>${t.byGroup.kontingent ? kr(t.byGroup.kontingent) + '/år' : ''}</span></div>
    <div class="list">${state.memberships.map((m) => {
      const o = orgById(m.orgId); if (!o) return '';
      return `<a class="li" href="#forening/${o.id}"><span class="ico">${ic('idcard')}</span>
        <span class="grow"><b>${h(o.name)}</b><small>${h(memberNames(o.id).join(' og ') || 'Hvem er medlem?')}</small></span>
        <span class="end"><b>${isNum(m.fee) ? kr(m.fee) + '/år' : '–'}</b>${isNum(m.fee) ? '' : '<small>Legg inn pris</small>'}</span></a>`;
    }).join('') || '<div class="empty">Ingen medlemskap</div>'}</div>`;
};

VIEWS['ny-avtale'] = function (type) {
  if (type && AG_TYPES[type]) {
    setChrome(AG_TYPES[type].n, 'avtaler', { back: '#ny-avtale' });
    const t = AG_TYPES[type];
    $view.innerHTML = `<form class="card" id="agForm">${agreementFields({ type, provider: t.def || '', person: 'felles', per: t.per }, 'full')}
      <div class="actions"><button class="btn" type="submit">Lagre</button></div></form>`;
    document.getElementById('agForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const ag = readAgreement(e.target, { id: uid(), type, quotes: [], dismissed: [] });
      state.agreements.push(ag); save(); toast('Avtalen er lagret'); location.replace('#avtale/' + ag.id);
    });
    return;
  }
  setChrome('Ny avtale', 'avtaler', { back: '#avtaler' });
  $view.innerHTML = ['lan', 'forsikring', 'abonnement'].map((g) => `<div class="sec"><h2>${GROUPS[g].n}</h2></div><div class="list">
    ${Object.entries(AG_TYPES).filter(([, t]) => t.g === g).map(([k, t]) => `<a class="li" href="#ny-avtale/${k}"><span class="ico">${ic(t.i)}</span><span class="grow"><b>${h(t.n)}</b></span>${chev()}</a>`).join('')}
  </div>`).join('');
};

VIEWS.rediger = function (id) {
  const ag = state.agreements.find((a) => a.id === id);
  if (!ag) { location.hash = '#avtaler'; return; }
  setChrome('Rediger', 'avtaler', { back: '#avtale/' + id });
  $view.innerHTML = `<form class="card" id="agForm">${agreementFields(ag, 'full')}
    <div class="actions"><button class="btn" type="submit">Lagre</button></div></form>
    <button class="btn block danger" data-act="del">${ic('trash', 18)} Slett avtalen</button>`;
  document.getElementById('agForm').addEventListener('submit', (e) => {
    e.preventDefault(); Object.assign(ag, readAgreement(e.target, ag)); save(); toast('Lagret'); location.replace('#avtale/' + id);
  });
  ui.acts.del = () => {
    if (!confirm('Slette denne avtalen?')) return;
    const i = state.agreements.indexOf(ag);
    state.agreements.splice(i, 1); save(); location.replace('#avtaler');
    toast('Avtalen er slettet', () => { state.agreements.splice(i, 0, ag); save(); route(); });
  };
};

/** Skjemafelter for en avtale. mode: 'quick' (veiviser) eller 'full'. */
function agreementFields(ag, mode) {
  const t = AG_TYPES[ag.type];
  const g = t.g;
  const ph = { lan: 'Navnet på banken', forsikring: 'F.eks. Gjensidige', abonnement: 'F.eks. Telia' }[g];
  let s = field('Leverandør', `<input name="provider" required value="${h(ag.provider)}" placeholder="${ph}">`);
  if (t.unit === 'cost') {
    const per = ag.per || t.per;
    s += field('Pris', `<div class="price"><input name="value" inputmode="decimal" value="${numStr(ag.value)}" placeholder="0">
      <div class="seg">${seg('per', 'mnd', 'per mnd', per)}${seg('per', 'aar', 'per år', per)}</div></div>`);
  } else {
    s += `<div class="row2">${field(t.unit === 'rate' ? 'Rente (nominell %)' : 'Rente (%)', `<input name="value" inputmode="decimal" value="${numStr(ag.value)}" placeholder="F.eks. 5,4">`)}
      ${field(t.unit === 'rate' ? 'Restgjeld (kr)' : 'Saldo (kr)', `<input name="amount" inputmode="numeric" value="${isNum(ag.amount) ? h(ag.amount) : ''}" placeholder="F.eks. 3000000">`)}</div>`;
  }
  s += field('Gjelder', `<select name="person"><option value="felles">Felles</option>${state.people.map((p) => `<option value="${p.id}" ${ag.person === p.id ? 'selected' : ''}>${h(p.name || 'Person')}</option>`).join('')}</select>`);
  if (ag.type === 'kredittkort') s += `<label class="check"><input type="checkbox" name="travelIns" ${ag.travelIns ? 'checked' : ''}><span>Kortet har reiseforsikring</span></label>`;
  if (mode === 'quick') return s;
  if (g === 'forsikring') {
    s += field('Polisenummer', `<input name="policyNo" value="${h(ag.policyNo || '')}">`);
    s += field('Dekning', `<textarea name="coverage" rows="2" placeholder="F.eks. Innbo 2 mill., Kasko">${h(ag.coverage || '')}</textarea>`);
    s += `<div class="row2">${field('Egenandel (kr)', `<input name="deductible" inputmode="numeric" value="${numStr(ag.deductible)}">`)}
      ${field('Skadetelefon', `<input name="contact" type="tel" value="${h(ag.contact || '')}">`)}</div>`;
    s += field('Lenke til skademelding', `<input name="claimUrl" type="url" value="${h(ag.claimUrl || '')}" placeholder="https://">`);
  }
  s += field(g === 'abonnement' ? 'Bindingstid til' : g === 'forsikring' ? 'Fornyes' : 'Rentebinding / fornyes', `<input name="renewal" type="date" value="${h(ag.renewal || '')}">`);
  if (t.unit === 'cost' && g !== 'lan') s += `<label class="check"><input type="checkbox" name="discountApplied" ${ag.discountApplied ? 'checked' : ''}><span>Vi får allerede medlemsrabatt her<small>Da regner ikke appen med prosentrabatter på denne</small></span></label>`;
  s += field('Notater', `<textarea name="notes" rows="2">${h(ag.notes || '')}</textarea>`);
  return s;
}

function readAgreement(form, base) {
  const f = new FormData(form);
  const g = (k) => String(f.get(k) ?? '').trim();
  const o = { ...base, provider: g('provider'), value: num(g('value')), person: g('person') || 'felles' };
  if (f.has('per')) o.per = g('per');
  if (form.querySelector('[name=amount]')) o.amount = num(g('amount'));
  for (const k of ['policyNo', 'coverage', 'contact', 'renewal', 'notes']) if (form.querySelector(`[name=${k}]`)) o[k] = g(k);
  if (form.querySelector('[name=deductible]')) o.deductible = num(g('deductible'));
  if (form.querySelector('[name=claimUrl]')) o.claimUrl = safeUrl(g('claimUrl'));
  if (form.querySelector('[name=travelIns]')) o.travelIns = f.get('travelIns') === 'on';
  if (form.querySelector('[name=discountApplied]')) o.discountApplied = f.get('discountApplied') === 'on';
  return o;
}

VIEWS.avtale = function (id) {
  const ag = state.agreements.find((a) => a.id === id);
  if (!ag) { location.hash = '#avtaler'; return; }
  const t = AG_TYPES[ag.type];
  setChrome(t.n, 'avtaler', { back: '#avtaler', action: { icon: 'edit', href: '#rediger/' + id, label: 'Rediger' } });
  const a = analyse(ag);
  const active = a.opts.filter((o) => !o.dismissed);
  const hidden = a.opts.filter((o) => o.dismissed);
  const benefits = matchingBenefits(ag);
  const claim = safeUrl(ag.claimUrl);
  const details = [
    ['Gjelder', personName(ag.person)],
    isNum(ag.amount) ? [t.unit === 'rate' ? 'Restgjeld' : 'Saldo', kr(ag.amount)] : null,
    ag.policyNo ? ['Polisenummer', ag.policyNo] : null,
    ag.coverage ? ['Dekning', ag.coverage] : null,
    isNum(ag.deductible) ? ['Egenandel', kr(ag.deductible)] : null,
    ag.contact ? ['Skadetelefon', `<a href="tel:${h(ag.contact.replace(/\s/g, ''))}">${h(ag.contact)}</a>`, true] : null,
    claim ? ['Skademelding', `<a href="${h(claim)}" target="_blank" rel="noopener">Åpne</a>`, true] : null,
    ag.renewal ? [t.g === 'abonnement' ? 'Bindingstid til' : 'Fornyes', fmtDate(ag.renewal)] : null,
    ag.travelIns ? ['Reiseforsikring', 'Inkludert i kortet'] : null,
    ag.discountApplied ? ['Medlemsrabatt', 'Har allerede'] : null,
    ag.notes ? ['Notater', ag.notes] : null
  ].filter(Boolean);
  const missing = !isNum(ag.value) ? 'Legg inn pris eller rente for å sammenligne.'
    : t.unit !== 'cost' && !isNum(ag.amount) ? 'Legg inn beløpet for å regne sparing i kroner.' : '';

  $view.innerHTML = `
    <div class="card">
      <div class="head"><span class="ico lg">${ic(t.i, 26)}</span>
        <div class="grow"><h2>${h(ag.provider || t.n)}</h2><small>${h(t.n)}</small></div></div>
      <div class="bigval">${h(priceText(ag)) || '<span class="note">Pris mangler</span>'}</div>
      ${t.unit === 'cost' && isNum(ag.value) ? `<p class="note">${(ag.per || t.per) === 'mnd' ? kr(agYearly(ag)) + ' per år' : kr(agYearly(ag) / 12) + ' per måned'}</p>` : ''}
      <dl class="kv" style="margin-top:10px">${details.map(([k, v, raw]) => `<div><dt>${k}</dt><dd>${raw ? v : h(v)}</dd></div>`).join('')}</dl>
      ${t.g === 'forsikring' && !ag.policyNo && !ag.coverage ? `<a class="btn block secondary" href="#rediger/${id}">${ic('plus', 18)} Legg inn polisenummer, dekning og egenandel</a>` : ''}
    </div>

    <div class="sec"><h2>Sammenligning</h2>${a.bestAny > 0 ? `<span class="green">Spar inntil ${kr(a.bestAny)}/år</span>` : ''}</div>
    <div class="card">
      ${missing ? `<p>${missing} <a href="#rediger/${id}">Legg inn</a></p>` : ''}
      <table class="cmp">
        <tr><td><b>I dag: ${h(ag.provider)}</b></td><td class="r">${h(priceText(ag)) || '–'}</td></tr>
        ${active.map((o) => `<tr class="${a.best === o ? 'best' : ''}">
          <td><b>${h(o.name)}</b>${o.org ? ` <span class="note">via ${h(o.org)}</span>` : ''}
            <span class="sub"><span class="tag ${o.sure ? 'sure' : 'maybe'}">${o.sure ? 'Sikker' : 'Mulig'}</span> ${h(o.text)} · ${h(o.note)}</span></td>
          <td class="r">${isNum(o.saving) ? `<b class="${o.saving > 0 ? 'green' : ''}">${o.saving > 0 ? '−' : '+'}${kr(Math.abs(o.saving))}</b><span class="sub">per år</span>` : '–'}
            <button class="x" data-act="hide" data-key="${h(o.key)}" aria-label="Ikke aktuelt">${ic('x', 16)}</button></td></tr>`).join('')}
      </table>
      ${!active.length && !missing ? '<p class="note">Ingen alternativer med tall ennå. Legg inn et tilbud under.</p>' : ''}
      ${hidden.length ? `<p class="note" style="margin-top:12px">Skjult som ikke aktuelt: ${hidden.map((o) => `${h(o.name)} <a href="#" data-act="unhide" data-key="${h(o.key)}">vis</a>`).join(', ')}</p>` : ''}
    </div>

    <details class="card" ${ag.quotes?.length ? '' : 'open'}>
      <summary>Legg inn et tilbud ${ic('chevR', 18)}</summary>
      <form id="quoteForm">
        <p class="note">For eksempel rente fra en annen bank, eller en pris dere har fått på forsikring.</p>
        ${field('Fra hvem', '<input name="provider" required placeholder="F.eks. en annen bank">')}
        ${t.unit === 'cost'
          ? field('Pris', `<div class="price"><input name="value" required inputmode="decimal"><div class="seg">${seg('per', 'mnd', 'per mnd', ag.per || t.per)}${seg('per', 'aar', 'per år', ag.per || t.per)}</div></div>`)
          : field('Rente (%)', '<input name="value" required inputmode="decimal">')}
        ${field('Notat', '<input name="note" placeholder="Valgfritt, f.eks. krever lønnskonto">')}
        <div class="actions"><button class="btn" type="submit">Legg til tilbud</button></div>
      </form>
    </details>

    ${TIPS[t.g] ? `<details class="card"><summary>Slik går dere fram ${ic('chevR', 18)}</summary>
      <ol class="steps">${TIPS[t.g].map((x) => `<li>${h(x)}</li>`).join('')}</ol></details>` : ''}

    ${benefits.length ? `<div class="sec"><h2>Medlemsfordeler som passer</h2></div><div class="list">${benefits.map(benefitRow).join('')}</div>` : ''}
    ${t.cmp ? `<a class="btn block secondary" href="${t.cmp[1]}" target="_blank" rel="noopener">Sammenlign i markedet: ${h(t.cmp[0])} ${ic('link', 18)}</a>` : ''}
  `;
  ui.acts.hide = (el) => {
    (ag.dismissed ||= []).push(el.dataset.key); save(); VIEWS.avtale(id);
    toast('Skjult som ikke aktuelt', () => { ag.dismissed = ag.dismissed.filter((k) => k !== el.dataset.key); save(); VIEWS.avtale(id); });
  };
  ui.acts.unhide = (el) => { ag.dismissed = ag.dismissed.filter((k) => k !== el.dataset.key); save(); VIEWS.avtale(id); };
  document.getElementById('quoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const v = num(f.get('value'));
    if (!isNum(v)) { toast('Skriv inn et tall'); return; }
    (ag.quotes ||= []).push({ id: uid(), provider: f.get('provider').trim(), value: v, per: f.get('per') || undefined, note: f.get('note').trim() });
    save(); toast('Tilbudet er lagt til'); VIEWS.avtale(id);
  });
};

/* ================= Medlemskap ================= */

function usedValue(orgId) {
  return availableBenefits().filter((b) => b.orgId === orgId && state.used[b.id]).reduce((s, b) => s + (state.used[b.id].value || 0), 0);
}

VIEWS.medlemskap = function () {
  setChrome('Medlemskap', 'medlemskap');
  const others = allOrgs().filter((o) => !membership(o.id));
  $view.innerHTML = `
    <p class="hint">Hvem er medlem hvor, hva koster det, og lønner det seg?</p>
    ${state.memberships.map((m) => {
      const o = orgById(m.orgId); if (!o) return '';
      const used = usedValue(o.id);
      const nUsed = availableBenefits().filter((b) => b.orgId === o.id && state.used[b.id]).length;
      const net = isNum(m.fee) ? used - m.fee : null;
      return `<a class="card" href="#forening/${o.id}" style="display:block;color:inherit;text-decoration:none">
        <div class="head"><span class="ico lg">${ic('idcard', 26)}</span>
          <div class="grow"><h2>${h(o.name)}</h2><small>${h(memberNames(o.id).join(' og ') || 'Trykk for å velge hvem som er medlem')}</small></div>${chev()}</div>
        <dl class="kv" style="margin-top:10px">
          <div><dt>Kontingent</dt><dd>${isNum(m.fee) ? kr(m.fee) + '/år' : '<span class="note">Ikke lagt inn</span>'}</dd></div>
          <div><dt>Fordeler i bruk</dt><dd>${nUsed ? `${nUsed} · ${kr(used)}/år` : '<span class="note">Ingen markert</span>'}</dd></div>
          ${net !== null && nUsed ? `<div><dt>Regnestykke</dt><dd><span class="tag ${net >= 0 ? 'sure' : 'maybe'}">${net >= 0 ? 'Lønner seg med ' + kr(net) : 'Koster ' + kr(-net) + ' mer'}</span></dd></div>` : ''}
        </dl>
        <p class="note">${o.benefits.length ? o.benefits.length + ' fordeler i katalogen' : 'Egne fordeler'}</p>
      </a>`;
    }).join('')}

    ${others.length ? `<div class="sec"><h2>Andre foreninger</h2></div><div class="list">
      ${others.map((o) => `<button class="li" data-act="join" data-id="${o.id}"><span class="ico">${ic('plus')}</span><span class="grow"><b>${h(o.name)}</b><small>Legg til medlemskap</small></span></button>`).join('')}</div>` : ''}

    <details class="card"><summary>Legg til forening eller kundeklubb ${ic('chevR', 18)}</summary>
      <form id="orgForm">${field('Navn', '<input name="name" required placeholder="F.eks. NAF, Coop, Trumf">')}
      <div class="actions"><button class="btn" type="submit">Legg til</button></div></form>
    </details>
  `;
  ui.acts.join = (el) => { state.memberships.push({ orgId: el.dataset.id, personIds: [], fee: null, memberNos: {} }); save(); location.hash = '#forening/' + el.dataset.id; };
  document.getElementById('orgForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = new FormData(e.target).get('name').trim(); if (!name) return;
    const id = 'egen-' + uid();
    state.customOrgs.push({ id, name, howTo: '' });
    state.memberships.push({ orgId: id, personIds: [], fee: null, memberNos: {} });
    save(); location.hash = '#forening/' + id;
  });
};

VIEWS.forening = function (id) {
  const o = orgById(id); const m = membership(id);
  if (!o || !m) { location.hash = '#medlemskap'; return; }
  setChrome(o.name, 'medlemskap', { back: '#medlemskap' });
  const used = availableBenefits().filter((b) => b.orgId === id && state.used[b.id]);
  $view.innerHTML = `
    <form class="card" id="mForm">
      <h2>Hvem er medlem?</h2>
      ${state.people.map((p) => `<label class="check"><input type="checkbox" name="member" value="${p.id}" ${m.personIds.includes(p.id) ? 'checked' : ''}><span>${h(p.name || 'Person')}</span></label>`).join('')}
      ${state.people.map((p) => field(`Medlemsnummer – ${h(p.name || 'Person')}`, `<input name="no_${p.id}" value="${h(m.memberNos?.[p.id] || '')}" placeholder="Valgfritt">`)).join('')}
      ${field('Kontingent per år (kr, samlet for husstanden)', `<input name="fee" inputmode="numeric" value="${numStr(m.fee)}" placeholder="F.eks. 4800">`)}
      <div class="actions"><button class="btn" type="submit">Lagre</button></div>
    </form>

    <div class="sec"><h2>Fordeler dere bruker</h2><span>${used.length ? kr(usedValue(id)) + '/år' : ''}</span></div>
    ${used.length ? `<div class="list">${used.map(benefitRow).join('')}</div>`
      : `<p class="hint">Åpne en fordel og velg «Vi bruker denne», så telles den med her.</p>`}
    ${o.benefits.length ? `<button class="btn block secondary" data-act="see">Se alle ${o.benefits.length} fordeler fra ${h(o.name)}</button>` : ''}
    ${o.custom ? `<a class="btn block secondary" href="#ny-fordel">Legg inn en fordel</a>` : ''}
    <button class="btn block danger" data-act="leave">${o.custom ? 'Fjern foreningen' : 'Vi er ikke medlem her'}</button>
  `;
  document.getElementById('mForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    m.personIds = f.getAll('member');
    m.memberNos = Object.fromEntries(state.people.map((p) => [p.id, String(f.get('no_' + p.id) || '').trim()]).filter(([, v]) => v));
    m.fee = num(f.get('fee'));
    save(); toast('Lagret'); location.hash = '#medlemskap';
  });
  ui.acts.see = () => { ui.org = id; ui.filter = 'alle'; ui.q = ''; location.hash = '#fordeler'; };
  ui.acts.leave = () => {
    if (!confirm(o.custom ? 'Fjerne foreningen og fordelene dere har lagt inn for den?' : `Fjerne medlemskapet i ${o.name}?`)) return;
    state.memberships = state.memberships.filter((x) => x.orgId !== id);
    if (o.custom) { state.customOrgs = state.customOrgs.filter((x) => x.id !== id); state.customBenefits = state.customBenefits.filter((x) => x.orgId !== id); }
    save(); location.hash = '#medlemskap';
  };
};

/* ================= Innstillinger ================= */

VIEWS.innstillinger = function () {
  setChrome('Innstillinger', 'hjem', { back: '#hjem' });
  $view.innerHTML = `
    <form class="card" id="pForm">
      <h2>Personer</h2>
      <p class="note">Fødselsmåned brukes til å sjekke aldersvilkår, for eksempel «under 34 år».</p>
      ${state.people.map((p, i) => `<div class="row2">${field(i === 0 ? 'Du' : 'Samboer', `<input name="name_${p.id}" value="${h(p.name)}" required>`)}
        ${field('Født (måned og år)', `<input name="birth_${p.id}" type="month" value="${h(p.birth)}">`)}</div>`).join('')}
      <div class="actions"><button class="btn" type="submit">Lagre</button></div>
    </form>

    <div class="sec"><h2>Konto og deling</h2></div>
    <div class="list">
      <a class="li" href="#konto"><span class="ico">${ic('users')}</span>
        <span class="grow"><b>${Sync.user ? h(Sync.user.email) : 'Logg inn'}</b><small id="syncLine">${h(Sync.user ? syncStatusText() : 'Del oversikten med samboer')}</small></span>${chev()}</a>
      <button class="li" data-act="reloadCatSet"><span class="ico">${ic('idcard')}</span>
        <span class="grow"><b>Fordelskatalog</b><small>${CATALOG.orgs.length ? `${CATALOG.orgs.length} foreninger · oppdatert ${catalogDate()}` : 'Ikke lastet'} · trykk for å hente på nytt</small></span></button>
    </div>

    <div class="sec"><h2>Data</h2></div>
    <div class="list">
      <button class="li" data-act="export"><span class="ico">${ic('file')}</span><span class="grow"><b>Eksporter</b><small>Lagre en sikkerhetskopi eller send til samboer</small></span></button>
      <label class="li"><span class="ico">${ic('layers')}</span><span class="grow"><b>Importer</b><small>Hent inn data fra en fil</small></span><input type="file" accept="application/json,.json" id="importFile" hidden></label>
      <button class="li" data-act="packs"><span class="ico">${ic('check')}</span><span class="grow"><b>Vis spørsmålene på nytt</b><small>Viser «Fyll ut oversikten» på Hjem igjen</small></span></button>
    </div>
    <p class="hint">${Sync.household ? 'Dataene lagres på enheten og synkroniseres med husstanden.' : 'Dataene ligger bare på denne enheten til du logger inn.'}
      Fordelskatalogen er oppdatert ${catalogDate()}.</p>
    <button class="btn block danger" data-act="reset">Slett alle data</button>
  `;
  document.getElementById('pForm').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    for (const p of state.people) { p.name = String(f.get('name_' + p.id)).trim() || p.name; p.birth = f.get('birth_' + p.id) || ''; }
    save(); toast('Lagret');
  });
  ui.acts.export = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vaare-fordeler-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
  };
  document.getElementById('importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const s = JSON.parse(await file.text());
      const next = s.v === 2 ? Object.assign(defaultState(), s) : s.v === 1 ? migrate(s) : null;
      if (!next) throw new Error();
      if (!confirm('Erstatte dataene på denne enheten med filen?')) return;
      state = next; save(); toast('Importert'); location.hash = '#hjem';
    } catch { toast('Kunne ikke lese filen'); }
  });
  ui.acts.packs = () => { state.packsDone = {}; save(); toast('Spørsmålene vises på Hjem'); };
  ui.acts.reloadCatSet = async () => {
    const err = await refreshCatalog();
    toast(err ? 'Kunne ikke hente fordeler: ' + err : `Hentet ${CATALOG.orgs.length} foreninger`);
    VIEWS.innstillinger();
  };
  ui.acts.reset = () => {
    if (!confirm('Slette alle data på denne enheten? Dette kan ikke angres.')) return;
    state = defaultState(); save(); location.hash = '#start';
  };
};

/* ================= Konto og deling ================= */

/** Spør om lokale data skal slås sammen med husstandens, eller erstattes. */
function chooseMode() {
  if (!hasLocalData()) return 'replace';
  return confirm('Det finnes allerede avtaler på denne enheten.\n\nOK: Ta dem med inn i husstanden (slå sammen).\nAvbryt: Bruk bare husstandens data.') ? 'merge' : 'replace';
}

VIEWS.konto = function () {
  const user = Sync.user, hh = Sync.household;
  const inside = !!(user && hh && state.onboarded);
  setChrome(inside ? 'Konto og deling' : '', inside ? 'hjem' : '', { back: inside ? '#innstillinger' : null, noTabs: !inside });
  const errBox = '<p class="note" id="authErr" style="color:var(--danger)"></p>';
  const busy = (btn, on) => { btn.disabled = on; btn.style.opacity = on ? .6 : 1; };
  const fail = (e) => { const el = document.getElementById('authErr'); if (el) el.textContent = e.message || String(e); };
  const welcome = inside ? '' : `<div class="welcome"><img src="icons/icon-192.png" alt=""><h1 class="q" style="margin-top:14px">Våre fordeler</h1>
    <p class="hint" style="font-size:.95rem">Medlemsfordeler, avtaler og hvor dere kan spare – felles for husstanden.</p></div>`;
  const doLogout = async () => { await Sync.signOut(); clearCatalog(); toast('Logget ut'); VIEWS.konto(); };
  const enter = async (msg) => { await refreshCatalog(); toast(msg); location.hash = state.onboarded ? '#hjem' : '#start'; };

  if (!user) {
    const signup = ui.authMode === 'signup';
    $view.innerHTML = `${welcome}
      <div class="card">
        <div class="seg" style="display:flex">
          <label style="flex:1"><input type="radio" name="mode" value="login" ${signup ? '' : 'checked'} data-act="mode"><span style="text-align:center">Logg inn</span></label>
          <label style="flex:1"><input type="radio" name="mode" value="signup" ${signup ? 'checked' : ''} data-act="mode"><span style="text-align:center">Ny konto</span></label>
        </div>
        <form id="authForm">
          ${field('E-post', '<input name="email" type="email" autocomplete="username" required inputmode="email" autocapitalize="off">')}
          ${field('Passord', `<input name="password" type="password" required minlength="10" autocomplete="${signup ? 'new-password' : 'current-password'}">`)}
          ${signup ? '<p class="note">Minst 10 tegn. La gjerne telefonen foreslå og lagre et sterkt passord.</p>' : ''}
          ${errBox}
          <div class="actions"><button class="btn" type="submit">${signup ? 'Lag konto' : 'Logg inn'}</button></div>
        </form>
      </div>
      <p class="hint">${signup ? 'Den første av dere lager konto og husstand. Den andre lager egen konto og skriver inn invitasjonskoden.' : 'Logg inn med kontoen du laget i appen.'}</p>`;
    ui.acts.mode = (el) => { ui.authMode = el.value; VIEWS.konto(); };
    document.getElementById('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.target); const btn = e.target.querySelector('button');
      busy(btn, true);
      try {
        const email = String(f.get('email')).trim(), pw = String(f.get('password'));
        const found = signup ? await Sync.signUp(email, pw) : await Sync.signIn(email, pw);
        if (found) {
          Sync.useHousehold(found, chooseMode());
          await enter('Innlogget – oversikten er hentet');
        } else { toast(signup ? 'Kontoen er laget' : 'Innlogget'); VIEWS.konto(); }
      } catch (err) { fail(err); busy(btn, false); }
    });
    return;
  }

  if (!hh) {
    $view.innerHTML = `${welcome}
      <div class="card"><p>Innlogget som <b>${h(user.email)}</b></p></div>
      <div class="card">
        <h2>Ny husstand</h2>
        <p>For den første av dere. Oversikten på denne enheten lastes opp, og du får en kode samboeren kan bruke.</p>
        ${errBox}
        <button class="btn block" data-act="create">Opprett husstand</button>
      </div>
      <form class="card" id="joinForm">
        <h2>Bli med i husstand</h2>
        <p>Har samboeren din allerede opprettet en husstand? Skriv inn koden fra appen deres.</p>
        ${field('Invitasjonskode', '<input name="code" required autocomplete="off" autocapitalize="characters" placeholder="F.eks. 4F9A2C1B" style="text-transform:uppercase;letter-spacing:.1em">')}
        <div class="actions"><button class="btn secondary" type="submit">Bli med</button></div>
      </form>
      <button class="btn block ghost" data-act="logout">Logg ut</button>`;
    ui.acts.create = async (btn) => {
      busy(btn, true);
      try { await Sync.createHousehold(); await refreshCatalog(); toast('Husstanden er opprettet'); VIEWS.konto(); }
      catch (e) { fail(e); busy(btn, false); }
    };
    document.getElementById('joinForm').addEventListener('submit', async (e) => {
      e.preventDefault(); const btn = e.target.querySelector('button'); busy(btn, true);
      try {
        await Sync.joinHousehold(new FormData(e.target).get('code'), chooseMode());
        await enter('Du er med i husstanden');
      } catch (err) { fail(err); busy(btn, false); }
    });
    ui.acts.logout = doLogout;
    return;
  }

  $view.innerHTML = `
    <div class="card">
      <div class="head"><span class="ico lg good">${ic('check', 26)}</span>
        <div class="grow"><h2>Husstanden er koblet til</h2><small id="syncLine">${h(syncStatusText())}</small></div></div>
      <p style="margin-top:12px">Innlogget som <b>${h(user.email)}</b></p>
    </div>
    <div class="card">
      <h2>Invitasjonskode til samboer</h2>
      <div class="bigval" style="letter-spacing:.12em">${h(hh.inviteCode || '–')}</div>
      <ol class="steps">
        <li>Samboeren åpner appen og velger <b>Logg inn</b>.</li>
        <li>Velger <b>Ny konto</b> og lager en konto.</li>
        <li>Skriver inn koden under <b>Bli med i husstand</b>.</li>
      </ol>
      <div class="actions"><button class="btn secondary" data-act="share">${navigator.share ? 'Del koden' : 'Kopier koden'}</button></div>
    </div>
    ${!state.onboarded ? '<a class="btn block" href="#start">Fortsett til oppsettet</a>' : ''}
    <div class="list">
      <button class="li" data-act="sync"><span class="ico">${ic('layers')}</span><span class="grow"><b>Synkroniser nå</b><small>Skjer ellers automatisk</small></span></button>
      <button class="li" data-act="logout"><span class="ico">${ic('chevL')}</span><span class="grow"><b>Logg ut</b><small>Dataene blir liggende på enheten</small></span></button>
    </div>
    <p class="hint">Når dere begge har konto: slå av «Allow new users to sign up» i Supabase (Authentication → Sign In / Providers), så kan ingen andre registrere seg.</p>
    <button class="btn block danger" data-act="leave">Forlat husstanden</button>`;
  ui.acts.share = async () => {
    const text = `Bli med i husstanden vår i Våre fordeler: ${location.origin + location.pathname}\nInvitasjonskode: ${hh.inviteCode}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(hh.inviteCode); toast('Koden er kopiert'); } }
    catch { /* avbrutt */ }
  };
  ui.acts.sync = () => { Sync.syncNow(); refreshCatalog(); toast('Synkroniserer …'); };
  ui.acts.logout = doLogout;
  ui.acts.leave = async () => {
    if (!confirm('Forlate husstanden? Dataene blir liggende hos samboeren og på denne enheten, men synkroniseres ikke lenger.')) return;
    try { await Sync.leaveHousehold(); clearCatalog(); toast('Du har forlatt husstanden'); location.hash = '#konto'; } catch (e) { toast(e.message); }
  };
};

/* ================= Introduksjon ================= */

VIEWS.start = function () {
  if (state.onboarded) { location.replace('#hjem'); return; }
  setChrome('', '', { noTabs: true });
  const step = ui.ob;
  const top = `<div class="wiz-top"><div class="progress"><div style="width:${(step + 1) * 50}%"></div></div>${step + 1} av 2</div>`;
  if (step === 0) {
    $view.innerHTML = `
      <div class="welcome"><img src="icons/icon-192.png" alt=""><h1 class="q" style="margin-top:14px">Velkommen</h1>
        <p class="hint" style="font-size:.95rem">Her samler dere medlemsfordeler, avtaler og hvor dere kan spare.</p></div>
      ${top}
      <form class="card" id="obForm">
        ${state.people.map((p, i) => `<div class="row2">${field(i === 0 ? 'Ditt navn' : 'Samboers navn', `<input name="name_${p.id}" value="${h(p.name)}" required autocomplete="off">`)}
          ${field('Født (måned)', `<input name="birth_${p.id}" type="month" value="${h(p.birth)}">`)}</div>`).join('')}
        <p class="note">Fødselsmåned brukes til aldersvilkår som «beste rente under 34 år».</p>
        <div class="actions"><button class="btn" type="submit">Neste</button></div>
      </form>`;
    document.getElementById('obForm').addEventListener('submit', (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      for (const p of state.people) { p.name = String(f.get('name_' + p.id)).trim(); p.birth = f.get('birth_' + p.id) || ''; }
      save(); ui.ob = 1; VIEWS.start();
    });
  } else {
    const orgs = allOrgs();
    $view.innerHTML = `${top}
      <h1 class="q">Hvem er medlem hvor?</h1>
      <p class="hint">Flere foreninger og kundeklubber kan legges til senere.</p>
      ${!CATALOG.orgs.length ? '<div class="card" style="border:1px solid var(--warn)"><p>Fordelskatalogen er ikke lastet, så foreningene vises ikke. Du kan fullføre nå og velge medlemskap senere under Medlemskap.</p></div>' : ''}
      <form id="obForm">
        ${orgs.map((o) => `<div class="card" style="padding:6px 16px"><h2 style="margin:10px 0 0">${h(o.name)}</h2>
          ${state.people.map((p) => `<label class="check"><input type="checkbox" name="${o.id}" value="${p.id}" ${membership(o.id)?.personIds.includes(p.id) ? 'checked' : ''}><span>${h(p.name)}</span></label>`).join('')}
        </div>`).join('')}
        <div class="actions"><button class="btn ghost" type="button" data-act="back">Tilbake</button><button class="btn" type="submit">Ferdig</button></div>
      </form>`;
    ui.acts.back = () => { ui.ob = 0; VIEWS.start(); };
    document.getElementById('obForm').addEventListener('submit', (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      for (const o of orgs) {
        const ids = f.getAll(o.id);
        let m = membership(o.id);
        if (ids.length && !m) { m = { orgId: o.id, personIds: [], fee: null, memberNos: {} }; state.memberships.push(m); }
        if (m) m.personIds = ids;
      }
      state.onboarded = true; save(); ui.ob = 0;
      location.replace('#hjem');
    });
  }
};

/* ================= Spørsmålspakker ================= */

VIEWS.pakke = function (key) {
  const pack = PACKS[key];
  if (!pack) { location.hash = '#hjem'; return; }
  if (!ui.pk || ui.pk.key !== key) ui.pk = { key, queue: null, i: 0, added: 0 };
  const pk = ui.pk;
  setChrome(pack.n, '', { back: '#hjem', noTabs: true });
  const finish = (msg) => {
    state.packsDone[key] = true; save(); ui.pk = null;
    toast(msg); location.replace('#hjem');
  };

  if (key === 'kontingent') {
    const ms = state.memberships.map((m) => ({ m, o: orgById(m.orgId) })).filter((x) => x.o);
    $view.innerHTML = `<h1 class="q">Hva koster medlemskapene?</h1>
      <p class="hint">Kontingent per år. Står ofte på fakturaen eller på Min side hos foreningen.</p>
      <form class="card" id="kForm">
        ${ms.map(({ m, o }) => field(h(o.name) + (memberNames(o.id).length ? ` <span class="note">(${h(memberNames(o.id).join(' og '))})</span>` : ''),
          `<input name="${o.id}" inputmode="numeric" value="${numStr(m.fee)}" placeholder="kr per år">`)).join('')}
        <div class="actions"><button class="btn" type="submit">Lagre</button></div>
      </form>`;
    document.getElementById('kForm').addEventListener('submit', (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      for (const { m, o } of ms) m.fee = num(f.get(o.id));
      finish('Kontingentene er lagret');
    });
    return;
  }

  if (!pk.queue) {
    $view.innerHTML = `<h1 class="q">Hvilke av disse har dere?</h1>
      <p class="hint">Kryss av alt som passer. Detaljene fyller dere inn etterpå.</p>
      <form class="card" id="pickForm" style="padding:4px 16px">
        ${pack.types.map((k) => {
          const t = AG_TYPES[k];
          const ex = state.agreements.filter((a) => a.type === k);
          return `<label class="check"><input type="checkbox" name="t" value="${k}">
            <span class="ico" style="width:32px;height:32px">${ic(t.i, 18)}</span>
            <span>${h(t.n)}${ex.length ? `<small>Registrert: ${h(ex.map((a) => a.provider).join(', '))}</small>` : ''}</span></label>`;
        }).join('')}
      </form>
      <div class="actions"><button class="btn ghost" data-act="none">Ingen flere</button><button class="btn" data-act="next">Neste</button></div>`;
    ui.acts.none = () => finish('Notert');
    ui.acts.next = () => {
      const sel = [...document.querySelectorAll('#pickForm input:checked')].map((x) => x.value);
      if (!sel.length) { finish('Notert'); return; }
      pk.queue = sel; pk.i = 0; VIEWS.pakke(key);
    };
    return;
  }

  const type = pk.queue[pk.i];
  const t = AG_TYPES[type];
  const hasOne = state.agreements.some((a) => a.type === type);
  $view.innerHTML = `
    <div class="wiz-top"><div class="progress"><div style="width:${((pk.i + 1) / pk.queue.length) * 100}%"></div></div>${pk.i + 1} av ${pk.queue.length}</div>
    <h1 class="q">${h(t.n)}</h1>
    <form class="card" id="qForm">
      ${agreementFields({ type, provider: hasOne ? '' : (t.def || ''), person: 'felles', per: t.per }, 'quick')}
      <p class="note">Polisenummer, dekning og annet kan legges inn senere.</p>
      <div class="actions"><button class="btn ghost" type="button" data-act="skip">Hopp over</button><button class="btn" type="submit">Lagre</button></div>
    </form>`;
  const next = () => {
    pk.i++;
    if (pk.i >= pk.queue.length) finish(pk.added ? `${pk.added} ${pk.added === 1 ? 'avtale' : 'avtaler'} lagt inn` : 'Ferdig');
    else { VIEWS.pakke(key); window.scrollTo(0, 0); }
  };
  ui.acts.skip = next;
  document.getElementById('qForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.agreements.push(readAgreement(e.target, { id: uid(), type, quotes: [], dismissed: [] }));
    pk.added++; save(); next();
  });
};

/* ================= Oppstart ================= */

Sync.init({
  getState: () => state,
  setState: (s, source) => {
    state = Object.assign(defaultState(), s, { v: 2 });
    localStorage.setItem(STORE_KEY, JSON.stringify(state)); // ikke save(): det ville sendt endringen tilbake
    if (source === 'remote') refreshFromRemote();
  },
  onStatus: (s) => {
    const el = document.getElementById('syncLine'); if (el) el.textContent = syncStatusText();
    if (s.state === 'loggedOut' && !/^#konto/.test(location.hash)) { clearCatalog(); location.hash = '#konto'; }
  }
});
if (CATALOG.orgs.length) linkCustomOrgs();
route();
if (Sync.user && Sync.household) refreshCatalog();
