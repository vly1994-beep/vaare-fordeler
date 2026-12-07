# Våre fordeler

En app for husstanden: medlemsfordeler fra fagforeninger og andre medlemskap, oversikt over
avtaler, lån og forsikringer, og hvor mye dere kan spare per år.

Appen er en installerbar nettapp (PWA). Den virker på både iPhone og Android og trenger ingen app-butikk.

## Kjøre lokalt

```
node tools/serve.js
```

Åpne http://localhost:5173.

## Filer

| Fil | Hva |
|---|---|
| `index.html`, `styles.css`, `app.js` | Selve appen |
| `supabase/catalog.sql` | Tabellen for fordelskatalogen. Innholdet ligger bak innlogging, ikke i koden. |
| `sw.js` | Offline-støtte. Øk `CACHE`-versjonen ved endringer. |
| `tools/make-icons.js` | Lager PNG-ikonene |

Se [PRODUKT.md](PRODUKT.md) for hva appen skal gjøre og planen videre.

## Slik regnes sparepotensialet

For hver avtale sammenlignes det dere har i dag med:
- **medlemsfordeler med tall**, f.eks. 20 % rabatt, en fast pris eller en eksempelrente
- **tilbud dere legger inn selv** (rente eller pris)

Hvert alternativ merkes:
- **Sikker**: faste priser, faste prosentrabatter og egne tilbud.
- **Mulig**: «inntil»-rabatter, eksempelrenter og vilkår appen ikke kan sjekke.

Alternativer med aldersgrense (`estimate.maxAge` i katalogen) tas bare med når et medlem er under grensen.
Alder regnes ut fra fødselsmåneden under Innstillinger. Alternativer dere markerer som «Ikke aktuelt» telles ikke med.

For lån er sparingen rentedifferanse × restgjeld (første års renter, omtrentlig). Forsiden viser sikker sparing,
pluss det som *kan* spares i tillegg.

## Fordelskatalogen

Katalogen ligger i Supabase (tabellen `catalog`) og kan bare leses av innloggede medlemmer av en husstand.
Kildefilen `private/catalog.json` ligger ikke i Git. Etter endringer: kjør `node tools/make-catalog-sql.js` og lim
`private/catalog.sql` inn i Supabase SQL Editor.

## Lagring

Dataene ligger i `localStorage` (nøkkel `vaare-fordeler-v2`). Data fra v1 blir flyttet over automatisk.
Felles synkronisering kommer i fase 2.
