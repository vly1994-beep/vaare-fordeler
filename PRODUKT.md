# Våre fordeler – produktbeskrivelse

Sist oppdatert: 7. desember 2026

## Formål

Én app for husstanden (to personer, iPhone og Android) som svarer på fire spørsmål:

1. **Har vi rabatt her?** – i hverdagen, i butikk og ved booking.
2. **Hva har vi?** – en komplett oversikt over lån, sparing, forsikringer, abonnementer og kontingenter.
3. **Kan vi spare?** – ærlig sparepotensial per år, med påminnelser og konkrete neste steg.
4. **Lønner medlemskapet seg?** – kontingenten mot verdien av fordelene vi bruker.

Nr. 1 og nr. 2–3 er like viktige.

## Beslutninger

| Tema | Valg |
|---|---|
| Plattform | Installerbar nettapp (PWA), ingen app-butikk |
| Omfang | Lån og sparing, forsikringer, abonnementer og kontingenter |
| Deling | Alt felles i skyen med innlogging; endringer synes på begge telefonene |
| Personer | Navn og fødselsmåned/-år; aldersvilkår regnes automatisk og endres over tid |
| Detaljnivå | Fullt: selskap, pris, polisenummer, dekning, egenandel, kontakt/skademelding, vedlegg (bilde/PDF), fornyelsesdato |
| Påminnelser | Push-varsel på telefonen |
| Fordelskatalog | Oppdateres automatisk hver måned; endringer foreslås og godkjennes |
| Stil | Rolig og ryddig, som en moderne bankapp: ekte ikoner, store tall, lite tekst |

## Funksjoner

### Hjem
- Sparepotensial per år, delt i **sikker** sparing (faste tall, vilkår oppfylt) og **mulig** sparing («inntil»-rabatter, eksempelrenter).
- Forslag med en handling: *Slik bytter du*, *Be om tilbud*, *Vurdert* eller *Ikke aktuelt*. Avviste forslag telles ikke med.
- Fornyes snart, for eksempel bindingstid som går ut og forsikringer som fornyes.
- Varsler om dobbeldekning, for eksempel reiseforsikring både via kredittkort og via forening.

### Fordeler (søk først)
- Søkefeltet øverst, med kompakte listelinjer.
- «Relevant for dere» øverst: fordeler som treffer avtaler dere har.
- Favoritter.
- *Slik bruker du den*: kode, medlemskort eller innlogging hos foreningen.
- Fordeler dere ikke oppfyller vilkårene for, for eksempel på grunn av alder, skjules eller merkes.

### Avtaler
- Grupper: Lån og sparing · Forsikringer · Abonnementer · Kontingenter.
- Pris per måned eller per år; appen regner om mellom dem.
- Per avtale: sammenligning med medlemsfordeler og egne tilbud, og lenker til markedssammenligning.

### Medlemskap
- Hvem som er medlem hvor, og kontingenten for hvert medlemskap.
- Verdien av fordelene dere bruker, sett opp mot kontingenten.

### Innstillinger
- Personer, deling/innlogging, varsler og eksport.

### Introduksjon
- Kort: navn og fødselsdato, deretter medlemskap. Så er dere inne i appen.
- Resten tas i små pakker («3 spørsmål om forsikring») med flervalg: «Hvilke av disse har dere?»

## Faser

1. **Ny versjon lokalt:** ny datamodell, nytt design, alle funksjonene over unntatt sky, varsler og vedlegg. ✅ Ferdig 7.12.2026
2. **Sky og publisering:** Supabase (innlogging, felles data, lagring av vedlegg) og hosting på https, slik at appen kan installeres på telefonene.
3. **Varsler og automatikk:** push-varsler før fornyelse og en månedlig oppdatering av fordelskatalogen.
