import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const Insights = () => {
  const { token } = useAuth();
  const [sites, setSites] = useState([]);
  const [error, setError] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    const fetchSites = async () => {
      try {
        const res = await fetch('/api/sites');
        const data = await res.json();
        setSites(data);
      } catch (err) {
        console.error('Failed to load sites:', err);
        setError('Unable to load site data');
      }
    };

    const fetchFavorites = async () => {
      try {
        const res = await fetch('/api/favorites', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setFavoriteIds(data.map((site) => site._id));
      } catch {
        // optional: silently fail if not logged in
      }
    };

    fetchSites();
    if (token) fetchFavorites();
  }, [token]);

  const toggleFavorite = async (siteId) => {
    if (!token) return;

    if (favoriteIds.includes(siteId)) return; // already added

    try {
      await fetch(`/api/favorites/${siteId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      setFavoriteIds([...favoriteIds, siteId]);
    } catch (err) {
      console.error('Failed to add favorite:', err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">📊 Insights</h1>
      {error && <p className="text-red-500">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sites.map((site) => (
          <div
            key={site._id}
            className="p-4 border rounded-lg shadow hover:shadow-lg bg-white transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold text-blue-900">{site.name}</h2>
              <button
                onClick={() => toggleFavorite(site._id)}
                disabled={favoriteIds.includes(site._id)}
                className={`text-${favoriteIds.includes(site._id) ? 'red-500' : 'gray-400'} hover:text-red-600`}
              >
                <Heart fill={favoriteIds.includes(site._id) ? 'currentColor' : 'none'} />
              </button>
            </div>

            {site.category && <p className="text-sm text-gray-700">🎨 {site.category}</p>}
            {site.website && (
              <p className="text-sm">
                🌐{' '}
                <a
                  href={site.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  {site.website}
                </a>
              </p>
            )}
            {site.location && (
              <p className="text-sm">📍 {site.location.lat}, {site.location.lng}</p>
            )}
            {site.raw_properties?.description && (
              <p className="text-sm text-gray-700 italic mt-2">
                📝 {site.raw_properties.description}
              </p>
            )}
            {site.raw_properties?.artwork_type && (
              <p className="text-sm">🧱 Type: {site.raw_properties.artwork_type}</p>
            )}
            {site.raw_properties?.['lit:colour'] && (
              <p className="text-sm">💡 Lighting: {site.raw_properties['lit:colour']}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Insights;
