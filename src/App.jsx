import { useCallback, useEffect, useMemo, useState } from 'react';
import SearchBar from './components/SearchBar';
import UserCard from './components/UserCard';
import { filterUsers, getErrorMessage, loadUsers, resultCountText } from './utils/users';

function App() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');

  // Load users once, when the component mounts (empty dependency array)
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        // Fetching and data checks live in utils/users.js (covered by unit tests)
        const data = await loadUsers(fetch, '/users.json', controller.signal);
        setUsers(data);
      } catch (err) {
        const message = getErrorMessage(err);
        if (message) {
          setError(message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();

    // Cancels the request if the component unmounts before it finishes
    return () => controller.abort();
  }, []);

  // Filtered list is derived data, so it is calculated, not stored in a separate state.
  // useMemo recalculates it only when users or searchText change.
  // filter() returns the SAME user objects, so React.memo cards keep their props
  const filteredUsers = useMemo(() => filterUsers(users, searchText), [users, searchText]);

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
            {resultCountText(filteredUsers.length, users.length)}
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