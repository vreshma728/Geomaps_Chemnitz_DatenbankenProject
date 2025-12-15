import React, { useState, useEffect, useRef } from 'react';
import axios from '../api';
import '../styles/searchbar.css';

export default function SearchBar({ search, onSearchChange, onSearchSelect, mapRef }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [hasSearched, setHasSearched] = useState(false);
  const [isUserInput, setIsUserInput] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    // Reset input on mount (page refresh)
    setInput('');
    setSuggestions([]);
    setHasSearched(false);
  }, []);

  useEffect(() => {
    // Only run when user types (ignore external prop changes)
    if (!isUserInput) return;

    if (input.trim() === '') {
      // Clear suggestions and notify parent search cleared
      setSuggestions([]);
      setHasSearched(false);
      if (onSearchChange) onSearchChange('');  // <-- notify parent here!
      return;
    }

    if (onSearchChange) onSearchChange(input);

    const fetchSuggestions = async () => {
      try {
        const response = await axios.get('/sites', {
          params: { search: input }
        });
        setSuggestions(response.data.slice(0, 10));
        setHasSearched(true);
      } catch {
        setSuggestions([]);
        setHasSearched(true);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [input, isUserInput, onSearchChange]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    setIsUserInput(true);
    setFocusedIndex(-1);
  };

  const handleSelect = (site) => {
    setInput(site.name);
    setIsUserInput(true);
    setSuggestions([]);
    setFocusedIndex(-1);

    if (mapRef?.current && site.location) {
      mapRef.current.setView([site.location.lat, site.location.lng], 16);
    }

    if (onSearchSelect) onSearchSelect(site.name);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      setFocusedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      setFocusedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[focusedIndex]);
    } else if (e.key === 'Escape') {
      setSuggestions([]);
      setFocusedIndex(-1);
    }
  };

  return (
    <div className="search-bar-container">
      <input
        type="text"
        value={input}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Search cultural sites..."
        className="search-input"
        autoComplete="off"
      />

      {input.trim() !== '' && hasSearched && (
        <ul className="search-suggestions" ref={listRef}>
          {suggestions.length > 0 ? (
            suggestions.map((site, index) => (
              <li
                key={site._id}
                className={`search-suggestion-item ${index === focusedIndex ? 'focused' : ''}`}
                onClick={() => handleSelect(site)}
              >
                <div className="suggestion-name"><strong>{site.name}</strong></div>
                <div className="suggestion-category">{site.category}</div>
                {site.website && (
                  <a
                    href={site.website}
                    target="_blank"
                    rel="noreferrer"
                    className="suggestion-website"
                  >
                    {site.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </li>
            ))
          ) : (
            <li className="search-suggestion-item">
              <em>No results found</em>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}