import { memo } from 'react';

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


export default memo(SearchBar);