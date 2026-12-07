// Lager SQL som legger fordelskatalogen inn i Supabase.
// Kilde: private/catalog.json (ligger ikke i Git).  Resultat: private/catalog.sql
// Kjør: node tools/make-catalog-sql.js   → lim innholdet inn i Supabase SQL Editor og trykk Run.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'private');
const catalog = JSON.parse(fs.readFileSync(path.join(dir, 'catalog.json'), 'utf8'));
const json = JSON.stringify(catalog);
if (json.includes('$katalog$')) throw new Error('Katalogen inneholder skilletegnet $katalog$');

const schema = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'catalog.sql'), 'utf8');
const sql = `${schema}
-- Katalogens innhold (oppdatert ${catalog.updated})
insert into public.catalog (id, data) values (1, $katalog$${json}$katalog$::jsonb)
on conflict (id) do update set data = excluded.data, updated_at = now();
`;
fs.writeFileSync(path.join(dir, 'catalog.sql'), sql);
console.log(`Skrev private/catalog.sql (${catalog.orgs.length} foreninger, ${catalog.orgs.reduce((s, o) => s + o.benefits.length, 0)} fordeler, ${sql.length} tegn)`);
