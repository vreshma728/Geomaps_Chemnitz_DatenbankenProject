import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { HeartOff } from 'lucide-react';
import "../styles/favorites.css";

const Favorites = () => {
  const { token } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch('/api/favorites', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }

        const data = await res.json();

        if (Array.isArray(data)) {
          setFavorites(data);
        } else {
          setError('Expected an array from /api/favorites');
          console.error('Expected array, got:', data);
        }
      } catch (err) {
        console.error('Failed to load favorites:', err);
        setError(err.message);
      }
    };

    fetchFavorites();
  }, [token]);

  const removeFavorite = async (siteId) => {
    try {
      await fetch(`/api/favorites/${siteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setFavorites(prev => prev.filter(site => (site._id || site.id) !== siteId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Your Favorite Places</h1>
      {error ? (
        <p className="text-red-600">Error: {error}</p>
      ) : favorites.length === 0 ? (
        <p>No favorites yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((site) => (
            <div
              key={site._id || site.id}
              className="p-4 border rounded-xl shadow hover:shadow-lg transition"
            >
              <h2 className="text-lg font-semibold text-blue-900">{site.name}</h2>

              {site.category && (
                <p className="text-sm text-gray-700">
                  <strong>Category:</strong> {site.category}
                </p>
              )}

              {site.website && (
                <p className="text-sm text-gray-700">
                  <strong>Website:</strong>{' '}
                  <a
                    href={site.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    {site.website}
                  </a>
                </p>
              )}

              {site.location && (
                <p className="text-sm text-gray-700">
                  <strong>Coordinates:</strong> {site.location.lat}, {site.location.lng}
                </p>
              )}

              {site.raw_properties?.description && (
                <p className="text-sm text-gray-700 italic mt-1">
                  📝 {site.raw_properties.description}
                </p>
              )}

              {site.raw_properties?.artwork_type && (
                <p className="text-sm text-gray-700">
                  <strong>Type:</strong> {site.raw_properties.artwork_type}
                </p>
              )}

              {site.raw_properties?.['lit:colour'] && (
                <p className="text-sm text-gray-700">
                  <strong>Lighting:</strong> {site.raw_properties['lit:colour']}
                </p>
              )}

              {site.raw_properties?.tourism && (
                <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mt-2">
                  {site.raw_properties.tourism}
                </span>
              )}

              <button
                onClick={() => removeFavorite(site._id || site.id)}
                className="mt-3 text-red-500 hover:text-red-700 flex items-center"
              >
                <HeartOff className="mr-1" /> Remove from Favorites
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
