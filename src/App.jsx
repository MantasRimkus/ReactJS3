import { useCallback, useEffect, useMemo, useState } from 'react';
import SearchBar from './components/SearchBar';
import UserCard from './components/UserCard';

function App() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');

  // Load users once, when the component mounts (empty dependency array)
  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        const response = await fetch('/users.json', { signal: controller.signal });
        // fetch does not throw on HTTP errors (404, 500), so response.ok is checked manually
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Nepavyko įkelti naudotojų. Bandykite vėliau.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();

    // Cancels the request if the component unmounts before it finishes
    return () => controller.abort();
  }, []);

  // Filtered list is derived data, so it is calculated, not stored in a separate state.
  // useMemo recalculates it only when users or searchText change.
  const filteredUsers = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (query === '') {
      return users;
    }
    // filter() returns the SAME user objects, so React.memo cards keep their props
    return users.filter((user) => user.name.toLowerCase().includes(query));
  }, [users, searchText]);

  // useCallback keeps the same function between renders,
  // so the memoized SearchBar does not receive a "new" prop every time
  const onSearchChange = useCallback((text) => {
    setSearchText(text);
  }, []);

  return (
    <div className="app">
      <h1>Naudotojų katalogas</h1>

      {isLoading && <p className="status">Kraunami naudotojai…</p>}

      {!isLoading && error && <p className="status status-error">{error}</p>}

      {!isLoading && !error && (
        <>
          <SearchBar value={searchText} onSearchChange={onSearchChange} />

          <p className="result-count">
            Rodoma: {filteredUsers.length} iš {users.length}
          </p>

          {filteredUsers.length === 0 ? (
            <p className="status">Naudotojų nerasta.</p>
          ) : (
            <ul className="user-list">
              {filteredUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export default App;