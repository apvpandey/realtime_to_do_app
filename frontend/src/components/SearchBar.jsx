import React, { useState, useCallback } from 'react';

export default function SearchBar({ onSearch, onFilter, activeFilter }) {
  const [searchVal, setSearchVal] = useState('');
  const [debounceTimer, setDebounceTimer] = useState(null);

  const handleSearch = useCallback(
    (value) => {
      setSearchVal(value);
      if (debounceTimer) clearTimeout(debounceTimer);
      const timer = setTimeout(() => {
        onSearch(value);
      }, 400);
      setDebounceTimer(timer);
    },
    [debounceTimer, onSearch]
  );

  const filters = [
    { value: '', label: 'All' },
    { value: 'todo', label: 'Todo' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
  ];

  return (
    <div className="search-bar">
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          value={searchVal}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search tasks..."
        />
        {searchVal && (
          <button
            className="clear-search"
            onClick={() => {
              setSearchVal('');
              onSearch('');
            }}
          >
            ✕
          </button>
        )}
      </div>
      <div className="filter-chips">
        {filters.map((f) => (
          <button
            key={f.value}
            className={`chip ${activeFilter === f.value ? 'chip-active' : ''}`}
            onClick={() => onFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
