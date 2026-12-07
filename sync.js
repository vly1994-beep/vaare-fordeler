'use strict';
/* ===========================================================
   Innlogging og synkronisering mot Supabase (uten eksterne biblioteker).

   - Innlogging med e-post og passord (Supabase Auth).
   - Hele husstandens data ligger i én rad (households.data).
   - Endringer lagres lokalt først, og sendes så opp.
   - Samtidige endringer slås sammen per avtale/fordel/medlemskap
     (treveis sammenslåing mot sist synkroniserte versjon).
   =========================================================== */

const Sync = (() => {
  const SB_URL = 'https://wdvpsiudsuyhxexybxvz.supabase.co';
  const SB_KEY = 'sb_publishable_QJezbr7Uv1odPStpYdAv5g_gAAF0flP'; // offentlig nøkkel, beskyttet av tilgangsregler
  const SESSION_KEY = 'vf-session';
  const META_KEY = 'vf-sync';
  const POLL_MS = 30000;

  let hooks = { getState: () => ({}), setState: () => {}, onStatus: () => {} };
  let session = read(SESSION_KEY);
  let meta = read(META_KEY) || {}; // { householdId, inviteCode, base, baseUpdatedAt }
  let status = { state: 'idle', at: null, error: '' };
  let pushTimer = null, pollTimer = null, busy = false, again = false;

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function write(k, v) { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }
  const clone = (x) => x == null ? x : JSON.parse(JSON.stringify(x));
  // Sammenligning uavhengig av nøkkelrekkefølge (Postgres/jsonb sorterer nøklene om)
  const stable = (x) => x === undefined || x === null ? 'null'
    : Array.isArray(x) ? '[' + x.map(stable).join(',') + ']'
    : typeof x === 'object' ? '{' + Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}'
    : JSON.stringify(x);
  const eq = (a, b) => stable(a) === stable(b);
  function setStatus(state, error = '') {
    status = { state, at: state === 'ok' ? new Date() : status.at, error };
    hooks.onStatus(status);
  }

  /* ---------------- HTTP ---------------- */

  class ApiError extends Error { constructor(msg, code) { super(msg); this.code = code; } }

  async function http(path, { method = 'GET', body, auth = true, headers = {} } = {}) {
    const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...headers };
    if (auth) { await ensureFresh(); if (!session) throw new ApiError('Ikke innlogget', 401); h.Authorization = 'Bearer ' + session.access_token; }
    let res;
    try { res = await fetch(SB_URL + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }); }
    catch { throw new ApiError('Ingen nettforbindelse', 0); }
    const text = await res.text();
    const json = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
    if (!res.ok) {
      const msg = json?.msg || json?.message || json?.error_description || json?.error || ('Feil ' + res.status);
      throw new ApiError(translate(msg), res.status);
    }
    return json;
  }

  function translate(msg) {
    const m = String(msg);
    if (/invalid login credentials/i.test(m)) return 'Feil e-post eller passord.';
    if (/already registered|already been registered|user already exists/i.test(m)) return 'Det finnes allerede en konto med denne e-posten. Logg inn i stedet.';
    if (/signups not allowed|signup is disabled/i.test(m)) return 'Nye kontoer er slått av for denne appen.';
    if (/password should be at least|weak password/i.test(m)) return 'Passordet er for svakt. Bruk minst 10 tegn.';
    if (/email.*invalid|invalid.*email/i.test(m)) return 'E-postadressen ser ikke riktig ut.';
    if (/rate limit/i.test(m)) return 'For mange forsøk. Vent litt og prøv igjen.';
    if (/email not confirmed/i.test(m)) return 'E-posten er ikke bekreftet. Slå av «Confirm email» i Supabase.';
    return m;
  }

  /* ---------------- Innlogging ---------------- */

  function storeSession(s) {
    if (!s?.access_token) return;
    session = {
      access_token: s.access_token, refresh_token: s.refresh_token,
      expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
      user: { id: s.user?.id, email: s.user?.email }
    };
    write(SESSION_KEY, session);
  }

  let refreshing = null;
  async function ensureFresh() {
    if (!session) return;
    if (session.expires_at - 60 > Date.now() / 1000) return;
    refreshing ||= (async () => {
      try {
        const s = await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: session.refresh_token } });
        storeSession(s);
      } catch (e) {
        if (e.code && e.code >= 400 && e.code < 500) { session = null; write(SESSION_KEY, null); setStatus('loggedOut'); }
        throw e;
      } finally { refreshing = null; }
    })();
    return refreshing;
  }

  async function signUp(email, password) {
    const s = await http('/auth/v1/signup', { method: 'POST', auth: false, body: { email, password } });
    if (!s?.access_token) throw new ApiError('Kontoen er laget, men må bekreftes på e-post. Slå av «Confirm email» i Supabase og prøv å logge inn.');
    storeSession(s);
    return afterLogin();
  }

  async function signIn(email, password) {
    const s = await http('/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email, password } });
    storeSession(s);
    return afterLogin();
  }

  async function signOut() {
    try { await http('/auth/v1/logout', { method: 'POST' }); } catch { /* logg ut lokalt uansett */ }
    session = null; meta = {};
    write(SESSION_KEY, null); write(META_KEY, null);
    stopPolling(); setStatus('loggedOut');
  }

  /** Finn husstanden til brukeren etter innlogging. Returnerer husstanden eller null. */
  async function afterLogin() {
    const rows = await http(`/rest/v1/household_members?select=household_id&user_id=eq.${session.user.id}&limit=1`);
    if (!rows?.length) { meta = {}; write(META_KEY, null); setStatus('noHousehold'); return null; }
    const hh = await fetchHousehold(rows[0].household_id);
    return hh;
  }

  async function fetchHousehold(id, fields = '*') {
    const rows = await http(`/rest/v1/households?id=eq.${id}&select=${fields}`);
    return rows?.[0] || null;
  }

  /* ---------------- Husstand ---------------- */

  function adopt(hh, data) {
    meta = { householdId: hh.id, inviteCode: hh.invite_code, base: clone(hh.data), baseUpdatedAt: hh.updated_at };
    write(META_KEY, meta);
    if (data !== undefined) hooks.setState(data, 'remote');
    setStatus('ok');
    startPolling();
  }

  /** Opprett ny husstand med dataene på denne enheten. */
  async function createHousehold() {
    const hh = await http('/rest/v1/rpc/create_household', { method: 'POST', body: { initial: hooks.getState() } });
    adopt(hh);
    return hh;
  }

  /** Bli med i husstand. mode: 'replace' (bruk husstandens data) eller 'merge'. */
  async function joinHousehold(code, mode = 'replace') {
    const hh = await http('/rest/v1/rpc/join_household', { method: 'POST', body: { code } });
    useHousehold(hh, mode);
    return hh;
  }

  /** Ta i bruk en husstand som allerede er hentet. */
  function useHousehold(hh, mode) {
    const remote = hh.data && Object.keys(hh.data).length ? hh.data : null;
    if (!remote) { adopt(hh); schedulePush(0); return; }
    const data = mode === 'merge' ? merge3(null, hooks.getState(), remote) : remote;
    adopt(hh, data);
    if (!eq(data, remote)) schedulePush(0);
  }

  async function leaveHousehold() {
    if (meta.householdId) await http('/rest/v1/rpc/leave_household', { method: 'POST', body: { h: meta.householdId } });
    meta = {}; write(META_KEY, null); stopPolling(); setStatus('noHousehold');
  }

  /* ---------------- Sammenslåing ---------------- */

  const COLLECTIONS = { agreements: 'id', customOrgs: 'id', customBenefits: 'id', memberships: 'orgId' };
  const VALUES = ['people', 'favorites', 'used', 'packsDone', 'onboarded'];

  /** Treveis sammenslåing: det som er endret lokalt siden base vinner, ellers det fra serveren. */
  function merge3(base, local, remote) {
    const out = { ...remote, ...local, v: local.v || remote.v };
    for (const k of VALUES) {
      const b = base?.[k], l = local[k], r = remote?.[k];
      out[k] = base && eq(l, b) && r !== undefined ? r : (l !== undefined ? l : r);
    }
    for (const [k, idf] of Object.entries(COLLECTIONS)) {
      const toMap = (arr) => new Map((arr || []).map((x) => [x[idf], x]));
      const B = toMap(base?.[k]), L = toMap(local[k]), R = toMap(remote?.[k]);
      const ids = [...new Set([...L.keys(), ...R.keys(), ...B.keys()])];
      out[k] = [];
      for (const id of ids) {
        const b = B.get(id), l = L.get(id), r = R.get(id);
        const localChanged = !base || !eq(l, b);
        const remoteChanged = !eq(r, b);
        const v = localChanged && (l !== undefined || base) ? l : remoteChanged ? r : l;
        if (v !== undefined) out[k].push(v);
      }
    }
    return out;
  }

  /* ---------------- Opp- og nedlasting ---------------- */

  function schedulePush(delay = 800) {
    if (!session || !meta.householdId) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => run(push), delay);
  }

  async function run(fn) {
    if (busy) { again = true; return; }
    busy = true;
    try { await fn(); }
    catch (e) { setStatus(e.code === 0 ? 'offline' : e.code === 401 ? 'loggedOut' : 'error', e.message); }
    finally { busy = false; if (again) { again = false; run(push); } }
  }

  async function push() {
    const local = hooks.getState();
    if (eq(local, meta.base)) { setStatus('ok'); return; }
    setStatus('syncing');
    for (let attempt = 0; attempt < 3; attempt++) {
      const path = `/rest/v1/households?id=eq.${meta.householdId}&updated_at=eq.${encodeURIComponent(meta.baseUpdatedAt)}&select=id,updated_at,data`;
      const rows = await http(path, { method: 'PATCH', body: { data: hooks.getState() }, headers: { Prefer: 'return=representation' } });
      if (rows?.length) {
        meta.base = clone(rows[0].data); meta.baseUpdatedAt = rows[0].updated_at; write(META_KEY, meta);
        setStatus('ok'); return;
      }
      await pull(true); // noen andre har endret i mellomtiden – hent, slå sammen og prøv igjen
    }
    throw new Error('Kunne ikke lagre. Prøv igjen.');
  }

  /** Hent endringer fra serveren og slå sammen med lokale endringer. */
  async function pull(force = false) {
    if (!session || !meta.householdId) return;
    if (!force) {
      const head = await fetchHousehold(meta.householdId, 'updated_at');
      if (!head) { meta = {}; write(META_KEY, null); setStatus('noHousehold'); return; }
      if (head.updated_at === meta.baseUpdatedAt) { setStatus('ok'); return; }
    }
    const hh = await fetchHousehold(meta.householdId);
    if (!hh) return;
    const local = hooks.getState();
    const merged = merge3(meta.base, local, hh.data || {});
    meta.base = clone(hh.data); meta.baseUpdatedAt = hh.updated_at; write(META_KEY, meta);
    if (!eq(merged, local)) hooks.setState(merged, 'remote');
    if (!eq(merged, hh.data)) schedulePush(0); else setStatus('ok');
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(() => { if (document.visibilityState === 'visible') run(() => pull()); }, POLL_MS);
  }
  function stopPolling() { clearInterval(pollTimer); pollTimer = null; }

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && meta.householdId) run(() => pull()); });
  window.addEventListener('online', () => { if (meta.householdId) run(push); });

  /* ---------------- Fordelskatalog (bak innlogging) ---------------- */

  /** Henter katalogen. Returnerer { data, updated_at } eller null hvis den ikke er tilgjengelig. */
  async function fetchCatalog() {
    if (!session) return null;
    const rows = await http('/rest/v1/catalog?id=eq.1&select=data,updated_at');
    return rows?.[0] || null;
  }

  /* ---------------- Offentlig grensesnitt ---------------- */

  return {
    init(h) {
      hooks = { ...hooks, ...h };
      if (session && meta.householdId) { setStatus('syncing'); run(async () => { await pull(); await push(); }); startPolling(); }
      else setStatus(session ? 'noHousehold' : 'loggedOut');
    },
    onLocalChange: () => schedulePush(),
    syncNow: () => run(async () => { await pull(); await push(); }),
    signUp, signIn, signOut, createHousehold, joinHousehold, useHousehold, leaveHousehold, afterLogin, fetchCatalog,
    get user() { return session?.user || null; },
    get household() { return meta.householdId ? { id: meta.householdId, inviteCode: meta.inviteCode } : null; },
    get status() { return status; },
    merge3 // eksponert for testing
  };
})();
