import { describe, it, expect, vi } from 'vitest';
import {
  normalizeText,
  filterUsers,
  isValidUser,
  prepareUsers,
  loadUsers,
  getErrorMessage,
  resultCountText,
} from '../../src/utils/users.js';

// Testiniai duomenys
const users = [
  { id: 1, name: 'Ona Ramanauskaitė', email: 'ona@test.lt', city: 'Vilnius' },
  { id: 2, name: 'Žygimantas Lukoševičius', email: 'zyg@test.lt', city: 'Kaunas' },
  { id: 3, name: 'Leanne Graham', email: 'leanne@test.com', city: 'Gwenborough' },
  { id: 4, name: 'Kęstutis Kazlauskas', email: 'kestas@test.lt', city: 'Klaipėda' },
];

// Netikras fetch atsakymas (mock)
function fakeResponse({ ok = true, status = 200, body = [] } = {}) {
  return { ok, status, json: async () => body };
}

// ---------------- normalizeText ----------------

describe('normalizeText', () => {
  it('paverčia mažosiomis raidėmis', () => {
    expect(normalizeText('ONA')).toBe('ona');
  });

  it('pašalina tarpus pradžioje ir gale', () => {
    expect(normalizeText('   ona  ')).toBe('ona');
  });

  it('pašalina lietuviškų raidžių ženklus', () => {
    expect(normalizeText('ąčęėįšųūž')).toBe('aceeisuuz');
  });

  it('tuščias tekstas lieka tuščias', () => {
    expect(normalizeText('')).toBe('');
  });

  it('ne tekstas (null, undefined, skaičius) grąžina tuščią eilutę', () => {
    expect(normalizeText(null)).toBe('');
    expect(normalizeText(undefined)).toBe('');
    expect(normalizeText(123)).toBe('');
  });
});

// ---------------- filterUsers ----------------

describe('filterUsers', () => {
  it('randa naudotoją pagal vardą', () => {
    const result = filterUsers(users, 'Ona');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('randa pagal pavardės dalį', () => {
    expect(filterUsers(users, 'graham')[0].name).toBe('Leanne Graham');
  });

  it('neskiria didžiųjų ir mažųjų raidžių', () => {
    expect(filterUsers(users, 'LEANNE')).toHaveLength(1);
  });

  it('randa lietuvišką vardą rašant be paukščiukų', () => {
    const result = filterUsers(users, 'zygimantas');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('randa rašant su lietuviškomis raidėmis', () => {
    expect(filterUsers(users, 'Kęstutis')[0].id).toBe(4);
  });

  it('tuščia paieška grąžina visą sąrašą', () => {
    expect(filterUsers(users, '')).toBe(users);
  });

  it('paieška iš tarpų laikoma tuščia', () => {
    expect(filterUsers(users, '    ')).toBe(users);
  });

  it('nieko neradus grąžina tuščią masyvą', () => {
    expect(filterUsers(users, 'Xyzzy')).toEqual([]);
  });

  it('vienos raidės paieška grąžina visus atitikmenis', () => {
    // "k" yra: Ramanauskaitė, Lukoševičius, Kęstutis Kazlauskas (ne Leanne Graham)
    expect(filterUsers(users, 'k').map((u) => u.id)).toEqual([1, 2, 4]);
  });

  it('tuščiame sąraše grąžina tuščią masyvą', () => {
    expect(filterUsers([], 'ona')).toEqual([]);
  });

  it('specialūs simboliai nesukelia klaidos', () => {
    expect(filterUsers(users, '.*(')).toEqual([]);
  });

  it('ieško tik pagal vardą, ne pagal miestą', () => {
    expect(filterUsers(users, 'Vilnius')).toEqual([]);
  });

  it('grąžina tuos pačius objektus (svarbu React.memo)', () => {
    expect(filterUsers(users, 'ona')[0]).toBe(users[0]);
  });
});

// ---------------- isValidUser ----------------

describe('isValidUser', () => {
  it('tinkamas naudotojas', () => {
    expect(isValidUser({ id: 1, name: 'Ona' })).toBe(true);
  });

  it('atmeta be vardo arba su tuščiu vardu', () => {
    expect(isValidUser({ id: 1 })).toBe(false);
    expect(isValidUser({ id: 1, name: '   ' })).toBe(false);
  });

  it('atmeta netinkamą ID (0, neigiamas, tekstas)', () => {
    expect(isValidUser({ id: 0, name: 'Ona' })).toBe(false);
    expect(isValidUser({ id: -5, name: 'Ona' })).toBe(false);
    expect(isValidUser({ id: '1', name: 'Ona' })).toBe(false);
  });

  it('atmeta null ir ne objektus', () => {
    expect(isValidUser(null)).toBe(false);
    expect(isValidUser('Ona')).toBe(false);
  });
});

// ---------------- prepareUsers ----------------

describe('prepareUsers', () => {
  it('palieka tinkamus naudotojus', () => {
    expect(prepareUsers(users)).toHaveLength(4);
  });

  it('išmeta netinkamus įrašus', () => {
    const data = [{ id: 1, name: 'Ona' }, { id: 2 }, null, { id: 3, name: 'Jonas' }];
    expect(prepareUsers(data).map((u) => u.id)).toEqual([1, 3]);
  });

  it('meta klaidą, jei duomenys ne masyvas', () => {
    expect(() => prepareUsers({ users: [] })).toThrow('Netinkamas duomenų formatas');
  });
});

// ---------------- loadUsers ----------------

describe('loadUsers', () => {
  it('grąžina naudotojus, kai atsakymas sėkmingas', async () => {
    const fetchMock = vi.fn(async () => fakeResponse({ body: users }));
    const result = await loadUsers(fetchMock, '/users.json');
    expect(result).toHaveLength(4);
  });

  it('kviečia fetch su nurodytu adresu ir signal', async () => {
    const fetchMock = vi.fn(async () => fakeResponse({ body: [] }));
    const signal = new AbortController().signal;
    await loadUsers(fetchMock, '/users.json', signal);
    expect(fetchMock).toHaveBeenCalledWith('/users.json', { signal });
  });

  it('meta klaidą esant HTTP 404', async () => {
    const fetchMock = vi.fn(async () => fakeResponse({ ok: false, status: 404 }));
    await expect(loadUsers(fetchMock, '/users.json')).rejects.toThrow('HTTP 404');
  });

  it('meta klaidą esant HTTP 500', async () => {
    const fetchMock = vi.fn(async () => fakeResponse({ ok: false, status: 500 }));
    await expect(loadUsers(fetchMock, '/users.json')).rejects.toThrow('HTTP 500');
  });

  it('meta klaidą, kai serveris grąžina ne masyvą', async () => {
    const fetchMock = vi.fn(async () => fakeResponse({ body: { error: 'x' } }));
    await expect(loadUsers(fetchMock, '/users.json')).rejects.toThrow('Netinkamas duomenų formatas');
  });

  it('perduoda tinklo klaidą toliau', async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(loadUsers(fetchMock, '/users.json')).rejects.toThrow('Failed to fetch');
  });
});

// ---------------- getErrorMessage ----------------

describe('getErrorMessage', () => {
  it('atšauktas užklausimas nerodo klaidos', () => {
    const abortError = new Error('aborted');
    abortError.name = 'AbortError';
    expect(getErrorMessage(abortError)).toBeNull();
  });

  it('kitos klaidos rodo pranešimą vartotojui', () => {
    expect(getErrorMessage(new Error('HTTP 500'))).toBe('Nepavyko įkelti naudotojų. Bandykite vėliau.');
  });

  it('veikia ir be klaidos objekto', () => {
    expect(getErrorMessage(undefined)).toContain('Nepavyko');
  });
});

// ---------------- resultCountText ----------------

describe('resultCountText', () => {
  it('suformuoja teksta "Rodoma: X iš Y"', () => {
    expect(resultCountText(3, 100)).toBe('Rodoma: 3 iš 100');
  });

  it('veikia kai nieko nerasta', () => {
    expect(resultCountText(0, 100)).toBe('Rodoma: 0 iš 100');
  });
});
