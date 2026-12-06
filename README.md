# Naudotojų katalogas

[![CI](https://github.com/MantasRimkus/ReactJS3/actions/workflows/ci.yml/badge.svg)](https://github.com/MantasRimkus/ReactJS3/actions/workflows/ci.yml)

React programa, kuri įkelia naudotojų sąrašą ir leidžia jame ieškoti pagal vardą. Paieška neskiria didžiųjų ir mažųjų raidžių ir veikia rašant be lietuviškų raidžių („zygimantas“ randa „Žygimantas“). Programa rodo įkėlimo būseną, klaidos pranešimą, rezultatų skaičių ir turi mygtuką paieškai išvalyti.

Projekte yra unit testai (Vitest), E2E testai (Playwright) ir automatinis testų paleidimas per GitHub Actions. Testavimo strategija aprašyta faile [QUALITY_STRATEGY.md](QUALITY_STRATEGY.md).

## Komanda

| Narys | Grupė | Atsakomybės |
|---|---|---|
| Mantas Rimkus | PI24SN | Programos kūrimas, unit ir E2E testai, GitHub Actions konfigūracija, dokumentacija, pristatymas |

## Technologijos

- **React 19** ir **Vite 8**: programa
- **Vitest 4** ir **@vitest/coverage-v8**: unit testai ir kodo padengimas
- **Playwright**: E2E testai naršyklėje
- **GitHub Actions**: CI/CD

## Projekto struktūra

```
├── .github/workflows/ci.yml    # GitHub Actions konfigūracija
├── public/users.json           # naudotojų duomenys (100 įrašų)
├── src/
│   ├── App.jsx                 # pagrindinis komponentas
│   ├── components/             # SearchBar, UserCard
│   └── utils/users.js          # programos logika (testuojama unit testais)
├── tests/
│   ├── unit/users.test.js      # 36 unit testai (Vitest)
│   └── e2e/search.spec.js      # 7 E2E testai (Playwright)
├── playwright.config.js        # E2E testų konfigūracija
├── vite.config.js              # Vite + Vitest + padengimo slenkstis (70 %)
├── QUALITY_STRATEGY.md
└── README.md
```

## Reikalinga aplinka

| Įrankis | Versija |
|---|---|
| Node.js | 22 (arba 20.19+) |
| npm | 10+ |
| Git | bet kuri naujesnė |

Patikrinti versijas:

```bash
node -v
npm -v
```

## Paleidimas

```bash
# 1. Parsisiųsti projektą
git clone https://github.com/MantasRimkus/ReactJS3.git
cd ReactJS3

# 2. Įdiegti priklausomybes
npm install

# 3. Paleisti programą
npm run dev
```

Programa veiks adresu, kurį parodys terminalas (pvz., http://localhost:5173).

## Testų paleidimas

```bash
# Unit testai
npm test

# Unit testai + kodo padengimo ataskaita
npm run test:coverage
```

Padengimo lentelė rodoma terminale, o išsami HTML ataskaita sukuriama faile `coverage/index.html`. Jei padengimas mažesnis nei 70 %, komanda baigiasi klaida.

```bash
# E2E testai (pirmą kartą reikia įdiegti naršyklę)
npx playwright install chromium
npm run test:e2e
```

E2E testai patys sukompiliuoja programą, paleidžia ją adresu http://localhost:4173 ir atlieka veiksmus naršyklėje.

## Testų rezultatai

| Testai | Kiekis | Rezultatas |
|---|---|---|
| Unit (Vitest) | 36 | ✅ visi praeina |
| E2E (Playwright) | 7 | ✅ visi praeina |
| Kodo padengimas (`src/utils`) | – | 100 % (reikalaujama ≥ 70 %) |

## CI/CD (GitHub Actions)

Po kiekvieno `git push` ir Pull Request GitHub automatiškai:

1. įdiegia priklausomybes;
2. paleidžia unit testus ir apskaičiuoja kodo padengimą (nukrenta, jei < 70 %);
3. paleidžia E2E testus Chromium naršyklėje.

Rezultatai: skirtukas **Actions** saugykloje. Kiekvieno paleidimo santraukoje (Summary) rodoma padengimo lentelė, o ataskaitos išsaugomos kaip artefaktai.

### Paskutinio paleidimo įrodymas

![Sėkmingas GitHub Actions paleidimas](docs/ci-success.png)

Visi paleidimai: https://github.com/MantasRimkus/ReactJS3/actions
