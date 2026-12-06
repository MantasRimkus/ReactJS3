// Naudotojų katalogo logika, atskirta nuo React komponentų.
// Čia esančios funkcijos neturi UI, todėl jas lengva testuoti unit testais.

// Paverčia tekstą paieškai patogiu pavidalu:
// pašalina tarpus pradžioje/gale, mažosios raidės, be lietuviškų raidžių ženklų.
// Pvz.: "  Žygimantas " -> "zygimantas"
export function normalizeText(text) {
  if (typeof text !== 'string') {
    return '';
  }
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD') // "ž" -> "z" + paukščiukas
    .replace(/[̀-ͯ]/g, ''); // pašalinami ženklai (paukščiukai, nosinės, taškai)
}

// Grąžina naudotojus, kurių vardas turi paieškos tekstą.
// Tuščia paieška grąžina visą sąrašą (tą patį masyvą).
export function filterUsers(users, searchText) {
  const query = normalizeText(searchText);
  if (query === '') {
    return users;
  }
  return users.filter((user) => normalizeText(user.name).includes(query));
}

// Ar įrašas iš users.json tinkamas rodyti
export function isValidUser(user) {
  return (
    user !== null &&
    typeof user === 'object' &&
    Number.isInteger(user.id) &&
    user.id > 0 &&
    typeof user.name === 'string' &&
    user.name.trim() !== ''
  );
}

// Patikrina gautus duomenis: turi būti masyvas, netinkami įrašai atmetami
export function prepareUsers(data) {
  if (!Array.isArray(data)) {
    throw new Error('Netinkamas duomenų formatas');
  }
  return data.filter(isValidUser);
}

// Atsisiunčia naudotojus. fetchFn perduodamas kaip parametras,
// todėl testuose galima naudoti netikrą (mock) fetch.
export async function loadUsers(fetchFn, url, signal) {
  const response = await fetchFn(url, { signal });
  // fetch nemeta klaidos esant HTTP klaidoms (404, 500), todėl tikrinama ranka
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
  return prepareUsers(data);
}

// Klaidos pranešimas vartotojui. Atšauktas užklausimas (AbortError) - ne klaida.
export function getErrorMessage(error) {
  if (error && error.name === 'AbortError') {
    return null;
  }
  return 'Nepavyko įkelti naudotojų. Bandykite vėliau.';
}

// Tekstas "Rodoma: X iš Y"
export function resultCountText(shown, total) {
  return `Rodoma: ${shown} iš ${total}`;
}
