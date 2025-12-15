import React, { useEffect, useState } from 'react'
import api from '../api'
import { HeartOff } from 'lucide-react'
import '../styles/favoritespage.css'

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/favorites')
      .then(res => {
        if (Array.isArray(res.data)) setFavorites(res.data)
        else setError('Invalid data format')
      })
      .catch(() => setError('Failed to load favorites'))
  }, [])

  const removeFavorite = async (id) => {
    try {
      await api.delete(`/favorites/${id}`)
      setFavorites(fav => fav.filter(s => (s._id || s.id) !== id))
    } catch {
      console.error('Could not remove favorite', id)
    }
  }

  // 🧠 Helper to safely extract hostname
  const getHostname = (urlString) => {
    try {
      return new URL(urlString, window.location.origin).hostname
    } catch {
      return 'Invalid URL'
    }
  }

  if (error) {
    return <div className="fp-error">Error: {error}</div>
  }

  return (
    <div className="fp-container">
      <h1 className="fp-title">Your Favorite Places</h1>

      {favorites.length === 0 && (
        <p className="fp-empty">No favorites yet. Go explore and add some!</p>
      )}

      <div className="fp-grid">
        {favorites.map(site => {
          const key = site._id || site.id
          return (
            <div key={key} className="fp-card">
              <div className="fp-card-header">
                <h2 className="fp-name">{site.name}</h2>
              </div>

              <dl className="fp-details">
                {site.category && (
                  <div>
                    <dt>Category:</dt>
                    <dd>{site.category}</dd>
                  </div>
                )}
                {site.raw_properties?.description && (
                  <div>
                    <dt>Note:</dt>
                    <dd>📝 {site.raw_properties.description}</dd>
                  </div>
                )}
                {site.website && (
                  <div>
                    <dt>Website:</dt>
                    <dd>
                      <a
                        href={site.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fp-link"
                      >
                        {getHostname(site.website)}
                      </a>
                    </dd>
                  </div>
                )}
                {site.location && (
                  <div>
                    <dt>Coords:</dt>
                    <dd>
                      {site.location.lat}, {site.location.lng}
                    </dd>
                  </div>
                )}
              </dl>

              <button
                className="fp-remove-btn"
                onClick={() => removeFavorite(key)}
              >
                <HeartOff /> Remove
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
