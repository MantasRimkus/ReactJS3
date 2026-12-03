import { memo } from 'react';

// Controlled search input. It does not keep its own state:
// the value comes from App, and every change goes back through onSearchChange.
function SearchBar({ value, onSearchChange }) {
  return (
    <div className="search-bar">
      <label htmlFor="search">Ieškoti pagal vardą</label>
      <div className="search-row">
        <input
          id="search"
          type="text"
          value={value}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Pvz.: Ona"
          autoComplete="off"
        />
        <button type="button" onClick={() => onSearchChange('')} disabled={value === ''}>
          Valyti paiešką
        </button>
      </div>
    </div>
  );
}

// memo + stable onSearchChange (useCallback in App) = SearchBar re-renders only when value changes
export default memo(SearchBar);