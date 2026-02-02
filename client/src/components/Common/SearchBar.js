import React from 'react';
import { FaSearch } from 'react-icons/fa';
import './SearchBar.css';

const SearchBar = ({ placeholder = "Buscar...", onSearch, value, onChange }) => {
  return (
    <div className="search-bar">
      <FaSearch className="search-icon" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (onSearch) onSearch(e.target.value);
        }}
        className="search-input"
      />
    </div>
  );
};

export default SearchBar;


