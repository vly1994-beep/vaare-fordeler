// Tester synkroniseringen (sync.js) mot en simulert Supabase-server med to «telefoner».
// Kjør: node tools/test-sync.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));

const code = fs.readFileSync(path.join(__dirname, '..', 'sync.js'), 'utf8');

/* ---------- Simulert Supabase ---------- */
const server = { users: {}, tokens: {}, households: {}, members: [], clock: 0, patches: 0 };
// jsonb sorterer nøkler om – simuler ved å snu rekkefølgen
const reorder = (x) => Array.isArray(x) ? x.map(reorder) : x && typeof x === 'object'
  ? Object.fromEntries(Object.keys(x).reverse().map((k) => [k, reorder(x[k])])) : x;
const ts = () => `2026-12-07T12:00:${String(++server.clock).padStart(2, '0')}.123456+00:00`;
const json = (status, body) => ({ ok: status < 300, status, text: async () => JSON.stringify(body) });

async function fakeFetch(url, opts = {}) {
  const u = new URL(url); const p = u.pathname; const q = u.searchParams;
  const body = opts.body ? JSON.parse(opts.body) : null;
  const uid = server.tokens[(opts.headers?.Authorization || '').replace('Bearer ', '')];
  const session = (id) => { const t = 'tok-' + Math.random(); server.tokens[t] = id; return { access_token: t, refresh_token: 'r-' + t, expires_in: 3600, user: { id, email: server.users[id].email } }; };
  if (p === '/auth/v1/signup') {
    if (Object.values(server.users).some((x) => x.email === body.email)) return json(422, { msg: 'User already registered' });
    const id = 'u' + (Object.keys(server.users).length + 1); server.users[id] = { email: body.email, pw: body.password };
    return json(200, session(id));
  }
  if (p === '/auth/v1/token' && q.get('grant_type') === 'password') {
    const id = Object.keys(server.users).find((k) => server.users[k].email === body.email && server.users[k].pw === body.password);
    return id ? json(200, session(id)) : json(400, { error_description: 'Invalid login credentials' });
  }
  if (p === '/auth/v1/logout') return json(204, null);
  if (!uid) return json(401, { message: 'JWT expired' });
  const isMember = (h) => server.members.some((m) => m.h === h && m.u === uid);
  if (p === '/rest/v1/rpc/create_household') {
    const id = 'h' + (Object.keys(server.households).length + 1);
    server.households[id] = { id, invite_code: 'KODE' + id.toUpperCase(), data: reorder(body.initial), updated_at: ts() };
    server.members.push({ h: id, u: uid });
    return json(200, server.households[id]);
  }
  if (p === '/rest/v1/rpc/join_household') {
    const hh = Object.values(server.households).find((x) => x.invite_code === body.code.trim().toUpperCase());
    if (!hh) return json(400, { message: 'Ugyldig kode' });
    if (!isMember(hh.id)) server.members.push({ h: hh.id, u: uid });
    return json(200, hh);
  }
  if (p === '/rest/v1/catalog') return json(200, server.members.some((m) => m.u === uid) ? [{ data: { updated: '2026-12-07', orgs: [{ id: 'x' }] }, updated_at: ts() }] : []);
  if (p === '/rest/v1/household_members') return json(200, server.members.filter((m) => m.u === uid).map((m) => ({ household_id: m.h })));
  if (p === '/rest/v1/households') {
    const id = q.get('id').replace('eq.', '');
    const hh = server.households[id];
    if (!hh || !isMember(id)) return json(200, []);
    if (opts.method === 'PATCH') {
      server.patches++;
      if (q.get('updated_at') !== 'eq.' + hh.updated_at) return json(200, []);
      hh.data = reorder(body.data); hh.updated_at = ts();
      return json(200, [hh]);
    }
    const sel = q.get('select');
    return json(200, [sel === 'updated_at' ? { updated_at: hh.updated_at } : hh]);
  }
  return json(404, { message: 'ukjent ' + p });
}

/* ---------- En «telefon» ---------- */
function device(name) {
  const store = {};
  const ctx = {
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    fetch: fakeFetch, URL, JSON, Math, Date, Object, Array, Map, Set, String, Error, Promise, encodeURIComponent,
    setTimeout: (fn) => { ctx.pending.push(fn); return ctx.pending.length; }, clearTimeout: () => {},
    setInterval: () => 0, clearInterval: () => {},
    document: { visibilityState: 'visible', addEventListener: () => {} }, window: { addEventListener: () => {} },
    pending: [], console
  };
  vm.createContext(ctx);
  vm.runInContext(code + '\nthis.Sync = Sync;', ctx);
  const d = { name, ctx, state: { v: 2, people: [], memberships: [], customOrgs: [], customBenefits: [], agreements: [], favorites: [], used: {}, packsDone: {}, onboarded: true } };
  ctx.Sync.init({ getState: () => d.state, setState: (s) => { d.state = s; }, onStatus: () => {} });
  d.flush = async () => { for (let i = 0; i < 10 && ctx.pending.length; i++) { const fns = ctx.pending.splice(0); for (const f of fns) await f(); await tick(); } };
  d.edit = async (fn) => { fn(d.state); ctx.Sync.onLocalChange(); };
  return d;
}
const tick = () => new Promise((r) => setImmediate(r));
const ag = (id, provider, value) => ({ id, type: 'innbo', provider, value, per: 'aar', quotes: [], dismissed: [] });
const names = (d) => d.state.agreements.map((a) => a.provider).sort().join(',');

(async () => {
  let n = 0; const ok = (msg) => console.log(`  ✓ ${++n}. ${msg}`);

  /* merge3 alene */
  const { merge3 } = device('x').ctx.Sync;
  const base = { agreements: [ag('a', 'If', 3000), ag('b', 'Tryg', 2000)], people: [{ id: 'p1', name: 'A' }], favorites: [] };
  const local = { ...base, agreements: [ag('a', 'If', 2500), ag('b', 'Tryg', 2000), ag('c', 'Ny lokal', 1)] };
  const remote = { ...base, agreements: [ag('a', 'If', 3000), ag('d', 'Ny fra samboer', 1)], favorites: ['x'] };
  const m = merge3(base, local, remote);
  same(m.agreements.map((x) => x.id).sort(), ['a', 'c', 'd']); // b slettet av samboer
  assert.strictEqual(m.agreements.find((x) => x.id === 'a').value, 2500);           // lokal endring beholdt
  same(m.favorites, ['x']);                                       // fjern endring tatt inn
  ok('Treveis sammenslåing: lokale endringer, samboers tillegg og sletting');

  /* To telefoner */
  const A = device('A'), B = device('B');
  await A.edit((s) => { s.people = [{ id: 'p1', name: 'A' }, { id: 'p2', name: 'B' }]; s.agreements.push(ag('a1', 'If', 3200)); });
  await A.ctx.Sync.signUp('a@test.no', 'passord1234');
  const hh = await A.ctx.Sync.createHousehold();
  assert.strictEqual(server.households[hh.id].data.agreements.length, 1);
  ok('A lager konto og husstand – lokale data lastes opp');

  const found = await B.ctx.Sync.signUp('b@test.no', 'passord1234');
  assert.strictEqual(found, null);
  await B.ctx.Sync.joinHousehold(hh.invite_code.toLowerCase(), 'replace');
  assert.strictEqual(names(B), 'If');
  ok('B lager konto og blir med med kode (små bokstaver går fint)');

  await B.edit((s) => s.agreements.push(ag('b1', 'Telia', 499)));
  await B.flush();
  await A.ctx.Sync.syncNow(); await A.flush();
  assert.strictEqual(names(A), 'If,Telia');
  ok('B legger til avtale – A får den ved synk');

  const patchesBefore = server.patches;
  await A.ctx.Sync.syncNow(); await A.flush(); await B.ctx.Sync.syncNow(); await B.flush();
  assert.strictEqual(server.patches, patchesBefore);
  ok('Ingen unødvendige opplastinger når ingenting er endret (tross omsorterte nøkler)');

  // Samtidige endringer: begge endrer uten å ha sett den andres endring
  await A.edit((s) => { s.agreements.find((x) => x.id === 'a1').value = 2900; });
  await B.edit((s) => { s.agreements.push(ag('b2', 'Fjordkraft', 900)); s.favorites = ['fordel-1']; });
  await B.flush();          // B lagrer først
  await A.flush();          // A får konflikt, henter, slår sammen og lagrer
  await B.ctx.Sync.syncNow(); await B.flush();
  for (const d of [A, B]) {
    assert.strictEqual(names(d), 'Fjordkraft,If,Telia');
    assert.strictEqual(d.state.agreements.find((x) => x.id === 'a1').value, 2900);
    same(d.state.favorites, ['fordel-1']);
  }
  ok('Samtidige endringer på begge telefonene – ingenting går tapt');

  await A.edit((s) => { s.agreements = s.agreements.filter((x) => x.id !== 'b1'); });
  await A.flush(); await B.ctx.Sync.syncNow(); await B.flush();
  assert.strictEqual(names(B), 'Fjordkraft,If');
  ok('Sletting på én telefon slår gjennom på den andre');

  const C = device('C');
  await C.edit((s) => s.agreements.push(ag('c1', 'Lokal på C', 1)));
  const f2 = await C.ctx.Sync.signIn('b@test.no', 'passord1234');
  C.ctx.Sync.useHousehold(f2, 'merge'); await C.flush();
  assert.strictEqual(names(C), 'Fjordkraft,If,Lokal på C');
  await B.ctx.Sync.syncNow(); await B.flush();
  assert.strictEqual(names(B), 'Fjordkraft,If,Lokal på C');
  ok('Innlogging på ny enhet med «slå sammen» tar med lokale avtaler');

  await assert.rejects(() => device('D').ctx.Sync.signIn('a@test.no', 'feil-passord'), /Feil e-post eller passord/);
  ok('Feil passord gir forståelig norsk melding');

  const E = device('E');
  await E.ctx.Sync.signUp('e@test.no', 'passord1234');
  assert.strictEqual(await E.ctx.Sync.fetchCatalog(), null);
  assert.strictEqual((await B.ctx.Sync.fetchCatalog()).data.orgs.length, 1);
  assert.strictEqual(await device('F').ctx.Sync.fetchCatalog(), null);
  ok('Katalogen hentes bare for innloggede husstandsmedlemmer');

  await A.ctx.Sync.syncNow(); await A.flush();
  await A.ctx.Sync.signOut();
  assert.strictEqual(A.ctx.Sync.user, null);
  assert.strictEqual(names(A), 'Fjordkraft,If,Lokal på C');
  ok('Utlogging beholder dataene på enheten');

  console.log(`\nAlle ${n} tester bestått.`);
})().catch((e) => { console.error('\nFEIL:', e); process.exit(1); });
