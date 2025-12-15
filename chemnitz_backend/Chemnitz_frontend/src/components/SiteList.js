import React, { useState, useEffect } from 'react';
import api from '../api'; // Use centralized api instance
import SearchBar from './Searchbar';

function SiteList({ onSelectSite }) {
  const [sites, setSites] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSites() {
      setLoading(true);
      setError(null);
      try {
        const params = {};
        if (search) params.search = search;
        if (category && category !== 'all') params.category = category; // Omit category for 'all'
        params._cacheBuster = Date.now(); // Prevent caching
        const response = await api.get('/sites', { params });
        console.log('Full Request URL:', api.defaults.baseURL + '/sites?' + new URLSearchParams(params).toString()); // Exact URL
        console.log('Full Response Data:', response.data); // Raw response
        setSites(response.data);
      } catch (err) {
        console.error('Error fetching sites:', err.response ? err.response.data : err.message);
        setError('Failed to load sites. Check console for details.');
      } finally {
        setLoading(false);
      }
    }
    fetchSites();
  }, [category, search]);

  return (
    <div>
      <h2>Cultural Sites</h2>

      <SearchBar search={search} onSearchSelect={setSearch} />

      <div style={{ marginTop: '10px', marginBottom: '10px' }}>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '6px' }}
        >
          <option value="all">All Categories</option>
          <option value="museum">Museum</option>
          <option value="monument">Monument</option>
          <option value="gallery">Gallery</option>
          <option value="restaurant">Restaurant</option>
          <option value="theatre">Theatre</option>
        </select>
      </div>

      {loading && <p>Loading sites...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <ul>
        {sites.map((site) => (
          <li key={site._id} style={{ margin: '10px 0' }}>
            <strong
              style={{ cursor: 'pointer', color: 'blue' }}
              onClick={() => onSelectSite(site)}
            >
              {site.name}
            </strong>{' '}
            - {site.category} -{' '}
            <a href={site.website} target="_blank" rel="noreferrer">
              Visit Website
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SiteList;