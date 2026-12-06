# Kokybės užtikrinimo strategija – Naudotojų katalogas

**Projektas:** Naudotojų katalogas (React + Vite)
**Autorius:** Mantas Rimkus, PI24SN
**Saugykla:** https://github.com/MantasRimkus/ReactJS3

## 1. Testuojama sistema

Naudotojų katalogas yra React programa, kuri įkelia naudotojų sąrašą (`public/users.json`, 100 įrašų) ir leidžia jame ieškoti pagal vardą. Programa rodo įkėlimo būseną, klaidos pranešimą, rezultatų skaičių („Rodoma: X iš Y“) ir turi mygtuką paieškai išvalyti.

Kad logiką būtų galima testuoti atskirai nuo UI, ji iškelta į `src/utils/users.js`:

| Funkcija | Paskirtis |
|---|---|
| `normalizeText` | Paruošia tekstą paieškai: tarpai, mažosios raidės, lietuviškų raidžių ženklai |
| `filterUsers` | Atrenka naudotojus pagal vardą |
| `isValidUser`, `prepareUsers` | Patikrina iš serverio gautus duomenis |
| `loadUsers` | Atsisiunčia duomenis ir apdoroja HTTP klaidas |
| `getErrorMessage` | Parenka klaidos pranešimą vartotojui |
| `resultCountText` | Suformuoja tekstą „Rodoma: X iš Y“ |

## 2. Rizika remtas testavimas (Risk-Based Testing)

Rizika vertinta pagal dvi ašis: **tikimybę**, kad funkcija suges, ir **poveikį** vartotojui, jei taip nutiktų.

| # | Kritinė sistemos dalis | Tikimybė | Poveikis | Rizika |
|---|---|---|---|---|
| R1 | Paieška ir filtravimas | Aukšta | Aukštas | **Aukšta** |
| R2 | Duomenų įkėlimas ir klaidų apdorojimas | Vidutinė | Aukštas | **Aukšta** |
| R3 | Duomenų tikrinimas ir rezultatų atvaizdavimas | Vidutinė | Vidutinis | **Vidutinė** |

### R1. Paieška ir filtravimas

**Kodėl rizikinga:** tai pagrindinė programos funkcija. Duomenyse daug lietuviškų vardų (Žygimantas, Kęstutis, Ramanauskaitė), o vartotojai dažnai rašo be lietuviškų raidžių („zygimantas“), didžiosiomis raidėmis arba su tarpais. Klaida čia reiškia, kad vartotojas neras ieškomo žmogaus.

**Kaip testuojama:**
- **Unit testai** (`normalizeText`, `filterUsers`, 18 testų):
  - sėkmingi atvejai: paieška pagal vardą ir pavardės dalį;
  - ribinės reikšmės: tuščia paieška, paieška iš tarpų, viena raidė, tuščias sąrašas;
  - lietuviškos raidės: rašant su ženklais ir be jų;
  - neigiami atvejai: nieko nerasta, specialūs simboliai (`.*(`), paieška pagal miestą negrąžina rezultatų, ne tekstas (`null`, skaičius).
- **E2E testai:** įvedus „Ona“ visi rodomi vardai turi „ona“; įvedus „zygimantas“ randamas „Žygimantas Lukoševičius“; nieko neradus rodomas pranešimas.

### R2. Duomenų įkėlimas ir klaidų apdorojimas

**Kodėl rizikinga:** programa priklauso nuo tinklo. `fetch` nemeta klaidos esant HTTP 404 ar 500, todėl be patikrinimo programa bandytų rodyti klaidingus duomenis arba „užstrigtų“. Serveris taip pat gali grąžinti netinkamo formato duomenis.

**Kaip testuojama:**
- **Unit testai** (`loadUsers`, `getErrorMessage`, 9 testai). Vietoj tikro `fetch` naudojamas netikras (mock, `vi.fn`), todėl galima imituoti bet kokį serverio atsakymą:
  - sėkmingas atsakymas;
  - fetch kviečiamas su teisingu adresu ir `signal`;
  - HTTP 404 ir HTTP 500;
  - ne masyvo formato atsakymas;
  - tinklo klaida (`Failed to fetch`);
  - atšauktas užklausimas (`AbortError`) nerodomas kaip klaida.
- **E2E testai:** Playwright imituoja HTTP 500 atsakymą (`page.route`) ir tikrina, kad rodomas klaidos pranešimas, o paieškos laukas nerodomas. Taip pat sulėtina atsakymą ir tikrina įkėlimo pranešimą „Kraunami naudotojai…“.

### R3. Duomenų tikrinimas ir rezultatų atvaizdavimas

**Kodėl rizikinga:** netinkamas įrašas (be vardo, be ID) galėtų sugadinti sąrašą arba sukelti React raktų (`key`) klaidas. Neteisingas rezultatų skaičius ar neveikiantis valymo mygtukas klaidintų vartotoją.

**Kaip testuojama:**
- **Unit testai** (`isValidUser`, `prepareUsers`, `resultCountText`, 9 testai):
  - tinkami įrašai praeina;
  - netinkami atmetami: be vardo, tuščias vardas, ID 0, neigiamas ar tekstinis ID, `null`;
  - ne masyvas meta klaidą;
  - rezultatų tekstas, kai yra rezultatų ir kai jų 0.
- **E2E testai:** po įkėlimo rodoma „Rodoma: 100 iš 100“ ir 100 kortelių; mygtukas „Valyti paiešką“ neaktyvus, kai paieška tuščia, o paspaudus išvalo lauką ir grąžina visą sąrašą.

## 3. Testų piramidė

```
            /\
           /  \      E2E (Playwright) – 7 testai
          /----\     tikroje naršyklėje, kaip vartotojas
         /      \
        /        \   Unit (Vitest) – 36 testai
       /__________\  greiti, izoliuoti, su mock
```

| Lygis | Įrankis | Kiekis | Kas tikrinama | Vieta |
|---|---|---|---|---|
| **Unit** (privaloma) | Vitest | 36 | Logika `src/utils/users.js` izoliuotai, be naršyklės ir tinklo | `tests/unit/` |
| **E2E** (pasirinkta) | Playwright | 7 | Visa programa naršyklėje: įkėlimas, paieška, klaidos, mygtukai | `tests/e2e/` |
| Integraciniai | – | – | Nenaudojami: programa neturi DB ar backend modulių | – |
| API | – | – | Nenaudojami: programa neturi REST API, duomenys yra statinis JSON failas | – |

**Kodėl tokia piramidė:** daugiausia testų yra apačioje, unit lygyje, nes jie greiti (36 testai trunka mažiau nei sekundę), tikslūs ir nepriklauso nuo naršyklės. E2E testų mažiau, nes jie lėtesni, bet tik jie patikrina, ar visos dalys veikia kartu: React komponentai, `useEffect`, `useMemo` ir UI.

## 4. Testavimo technikos

- **Ekvivalentinės klasės:** paieškos tekstas skirstomas į klases (tuščias, iš tarpų, randantis, nerandantis, su lietuviškomis raidėmis), ir kiekvienai klasei yra testas.
- **Ribinių reikšmių analizė:** ID 0 ir 1, viena raidė, tuščias sąrašas, 0 rezultatų.
- **Neigiami testai:** HTTP klaidos, netinkami duomenys, `null`, specialūs simboliai.
- **Mock (imitacija):** `fetch` unit testuose pakeičiamas `vi.fn()`; E2E testuose serverio atsakymas imituojamas `page.route()`.

## 5. Kodo padengimas (Code Coverage)

- **Įrankis:** Vitest su `@vitest/coverage-v8`.
- **Matuojama:** `src/utils/` (programos logika). UI komponentai (`App.jsx`, `SearchBar.jsx`, `UserCard.jsx`) tikrinami E2E testais.
- **Slenkstis:** **70 %** eilučių, šakų, funkcijų ir sakinių (`vite.config.js` → `coverage.thresholds`).
- **Pasiektas rezultatas:** 100 % visomis metrikomis.
- Jei padengimas nukrenta žemiau 70 %, komanda `npm run test:coverage` baigiasi klaida, ir GitHub Actions paleidimas nukrenta.

## 6. CI/CD (GitHub Actions)

Failas `.github/workflows/ci.yml` paleidžiamas po kiekvieno `git push` ir sukūrus Pull Request:

1. **Unit testai + kodo padengimas:** įdiegiamos priklausomybės, paleidžiama `npm run test:coverage`, padengimo lentelė rodoma paleidimo santraukoje (Summary), ataskaita išsaugoma kaip artefaktas `coverage-report`.
2. **E2E testai:** paleidžiami tik jei unit testai praėjo. Įdiegiama Chromium naršyklė, sukompiliuojama programa ir paleidžiami Playwright testai. Ataskaita išsaugoma kaip `playwright-report`.

Paleidimas **nukrenta (raudonas)**, jei:
- bent vienas unit ar E2E testas nepraeina;
- kodo padengimas mažesnis nei 70 %;
- programa nesikompiliuoja.

## 7. Kas netestuojama

| Netestuojama | Priežastis |
|---|---|
| `React.memo` / `useCallback` atvaizdavimo optimizacija | Tai našumo savybė, ji nekeičia to, ką mato vartotojas. Tikrinta rankiniu būdu naršyklės konsolėje (`UserCard render` žinutės) |
| Dizainas ir CSS | Vizualinė išvaizda nėra verslo logika; tikrinta vizualiai |
| Kitos naršyklės (Firefox, Safari) | E2E testai vykdomi tik Chromium, kad CI būtų greitas |
| Našumas su labai dideliu duomenų kiekiu | Duomenų rinkinys fiksuotas (100 įrašų) |
| Prieinamumas (accessibility) išsamiai | Iš dalies tikrinama, nes E2E testai elementus randa pagal `label` ir `role` |

## 8. Kokybės kriterijai

Versija laikoma tinkama, kai:
- ✅ visi unit testai praeina;
- ✅ visi E2E testai praeina;
- ✅ kodo padengimas ≥ 70 %;
- ✅ GitHub Actions paleidimas žalias;
- ✅ programa sukompiliuojama (`npm run build`) be klaidų.
