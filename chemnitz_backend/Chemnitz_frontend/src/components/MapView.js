import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-routing-machine';
import api from '../api';
import 'leaflet/dist/leaflet.css';
import SearchBar from './Searchbar';
import '../styles/mapview.css';

// Fix leaflet icons default URLs
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const categories = ['all', 'restaurant', 'museum', 'theatre', 'artwork', 'hotel', 'gallery', 'guest_house'];

// New vivid colored SVG pin icons with emoji inside
const categoryIcons = {
  restaurant: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#e74c3c" stroke="#c0392b" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🍴</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  museum: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#2980b9" stroke="#1c5980" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🏛️</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  theatre: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#9b59b6" stroke="#6c3483" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🎭</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  artwork: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#1abc9c" stroke="#117a65" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🖼️</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  hotel: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#2ecc71" stroke="#27ae60" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🏨</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  gallery: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#e67e22" stroke="#ba4a00" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🖌️</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
  guest_house: L.divIcon({
    className: 'custom-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path fill="#ff69b4" stroke="#c71585" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
      <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">🏠</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  }),
};

// Custom icon for visited sites
const visitedIcon = L.divIcon({
  className: 'visited-pin',
  html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
    <path fill="#ffd700" stroke="#b8860b" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
    <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">⭐</text>
  </svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

// Custom icon for user's location
const userLocationIcon = L.divIcon({
  className: 'user-location-pin',
  html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
    <path fill="#3498db" stroke="#2980b9" stroke-width="2" d="M16 0c-7.732 0-14 6.268-14 14 0 11 14 26 14 26s14-15 14-26c0-7.732-6.268-14-14-14z"/>
    <text x="16" y="22" text-anchor="middle" font-size="16" font-family="Arial" dy=".3em">📍</text>
  </svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

// Component to handle map updates for user location
function LocationMarker({ userLocation }) {
  const map = useMap();

  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, 15);
    }
  }, [userLocation, map]);

  return userLocation ? (
    <Marker position={userLocation} icon={userLocationIcon}>
      <Popup>You are here!</Popup>
    </Marker>
  ) : null;
}

// Component to handle routing
function RoutingControl({ userLocation, destination }) {
  const map = useMap();
  const routingControlRef = useRef(null);

  useEffect(() => {
    if (!userLocation || !destination) {
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
      return;
    }

    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
    }

    routingControlRef.current = L.Routing.control({
      waypoints: [
        L.latLng(userLocation[0], userLocation[1]),
        L.latLng(destination.lat, destination.lng),
      ],
      routeWhileDragging: true,
      showAlternatives: true,
      lineOptions: {
        styles: [{ color: '#0066ff', weight: 4 }],
      },
      fitSelectedRoutes: true,
      show: true,
      createMarker: () => null,
    }).addTo(map);

    return () => {
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
      }
    };
  }, [userLocation, destination, map]);

  return null;
}

export default function MapView({ onOpenReviewModal }) {
  const [sites, setSites] = useState([]);
  const [visitedSites, setVisitedSites] = useState([]);
  const [search, setSearch] = useState(() => {
    const savedSearch = localStorage.getItem('search');
    return savedSearch || '';
  });
  const [category, setCategory] = useState(() => {
    const savedCategory = localStorage.getItem('category');
    return savedCategory === null ? 'all' : savedCategory; // Default to 'all' if no saved category
  });
  const [favorites, setFavorites] = useState([]);
  const [zoom, setZoom] = useState(() => Number(localStorage.getItem('zoom') || 13));
  const [center, setCenter] = useState(() => {
    const saved = localStorage.getItem('center');
    return saved ? JSON.parse(saved) : [50.83, 12.92];
  });
  const [userLocation, setUserLocation] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [destination, setDestination] = useState(null);
  const watchIdRef = useRef(null);
  const mapRef = useRef(null);
  const navigate = useNavigate();

  // Log prop for debugging
  useEffect(() => {
    console.log('MapView onOpenReviewModal:', typeof onOpenReviewModal);
  }, [onOpenReviewModal]);

  // Fetch favorites
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    api.get('/user/favorites')
      .then((res) => {
        console.log('Favorites fetched:', res.data);
        setFavorites(res.data.map((site) => site._id));
      })
      .catch(() => setFavorites([]));
  }, []);

  // Fetch visited sites with 404 handling
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    api.get('/user/visited-sites')
      .then((res) => {
        console.log('Visited sites fetched:', res.data);
        setVisitedSites(res.data);
      })
      .catch((err) => {
        console.warn('Visited sites endpoint not found or failed:', err);
        setVisitedSites([]); // Fallback to empty array on 404
      });
  }, []);

  // Fetch sites based on search and category
  useEffect(() => {
    const params = [];
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (category !== 'all') params.push(`category=${encodeURIComponent(category)}`); // Only add category if not 'all'
    const queryString = params.length ? '?' + params.join('&') : '';
    console.log('API request URL constructed:', `/sites${queryString}`); // Debug log
    api.get(`/sites${queryString}`)
      .then((response) => {
        console.log('API response raw:', response.data);
        setSites(response.data);
      })
      .catch((err) => {
        console.error('Error loading sites:', err.response ? { status: err.response.status, data: err.response.data } : err.message);
        setSites([]);
      });
  }, [search, category]);

  // Update localStorage
  useEffect(() => {
    localStorage.setItem('search', search);
    localStorage.setItem('category', category);
    localStorage.setItem('center', JSON.stringify(center));
    localStorage.setItem('zoom', zoom);
  }, [search, category, center, zoom]);

  const toggleFavorite = (siteId) => {
    if (!localStorage.getItem('token')) {
      alert('Please login to manage favorites.');
      navigate('/login');
      return;
    }
    if (favorites.includes(siteId)) {
      api.delete(`/user/favorites/${siteId}`)
        .then(() => {
          setFavorites(favorites.filter((id) => id !== siteId));
        })
        .catch(() => alert('Error removing favorite'));
    } else {
      api.post(`/user/favorites/${siteId}`)
        .then(() => {
          setFavorites([...favorites, siteId]);
        })
        .catch(() => alert('Error adding favorite'));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleShowMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    if (isTracking) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setUserLocation(null);
      setIsTracking(false);
      setDestination(null);
      return;
    }

    setIsTracking(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to retrieve your location. Please ensure location services are enabled.');
        setIsTracking(false);
      },
      { enableHighAccuracy: true }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
      },
      (error) => {
        console.error('Error watching location:', error);
        setIsTracking(false);
        setDestination(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleGetDirections = (site) => {
    if (!userLocation) {
      alert('Please enable "Show My Location" to get directions.');
      return;
    }
    setDestination({ lat: site.location.lat, lng: site.location.lng });
  };

  const onMoveEnd = (e) => {
    const map = e.target;
    const newCenter = map.getCenter();
    const newZoom = map.getZoom();
    setCenter([newCenter.lat, newCenter.lng]);
    setZoom(newZoom);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <div className="mapview-container">
      <div className="mapview-header">
        <SearchBar
          search={search}
          onSearchChange={setSearch}
          onSearchSelect={setSearch}
          mapRef={mapRef}
          onSitesFetched={setSites}
          onOpenReviewModal={onOpenReviewModal || (() => console.error('onOpenReviewModal not provided'))}
        />
        <select
          className="mapview-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' ')}
            </option>
          ))}
        </select>
        <button
          className="mapview-favorites-btn"
          onClick={() => navigate('/favorites')}
          aria-label="View Favorites"
        >
          Favorites
          {favorites.length > 0 && ` (${favorites.length})`}
        </button>
        <button
          className="mapview-location-btn"
          onClick={handleShowMyLocation}
          aria-label={isTracking ? 'Stop Showing My Location' : 'My Location'}
        >
          {isTracking ? 'Hide My Location' : 'Show My Location'}
        </button>
        <button className="mapview-logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '80vh', width: '100%' }}
        whenCreated={(mapInstance) => {
          mapRef.current = mapInstance;
          mapInstance.on('moveend', onMoveEnd);
        }}
      >
        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker userLocation={userLocation} />
        <RoutingControl userLocation={userLocation} destination={destination} />
        {sites.length > 0 ? (
          sites.map((site) => (
            <Marker
              key={`site-${site._id}`}
              position={[site.location.lat, site.location.lng]}
              icon={categoryIcons[site.category] || new L.Icon.Default()}
            >
              <Popup>
                <div>
                  <strong>{site.name}</strong><br />
                  Category: {site.category}<br />
                  {site.raw_properties?.opening_hours && (
                    <>
                      <strong>Opening Hours:</strong><br />
                      <em>{site.raw_properties.opening_hours}</em><br />
                    </>
                  )}
                  {site.raw_properties?.phone && (
                    <>
                      <strong>Phone:</strong> {site.raw_properties.phone}<br />
                    </>
                  )}
                  {site.website && (
                    <a
                      href={site.website}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'inline-block', marginTop: 5 }}
                    >
                      Visit Website
                    </a>
                  )}
                  {site.reviews?.length > 0 && (
                    <>
                      <br />
                      <strong>Reviews:</strong><br />
                      {site.reviews.map((review) => (
                        <p key={review._id}>Rating: {review.rating}/5 - {review.text}</p>
                      ))}
                    </>
                  )}
                  <br />
                  <button
                    style={{ marginTop: '10px', cursor: 'pointer', background: 'lightblue' }}
                    onClick={() => toggleFavorite(site._id)}
                  >
                    {favorites.includes(site._id) ? 'Remove from Favorites' : 'Add to Favorites'}
                  </button>
                  <button
                    style={{ marginTop: '10px', marginLeft: '10px', cursor: 'pointer', backgroundColor: 'lightblue' }}
                    onClick={() => handleGetDirections(site)}
                  >
                    Get Directions
                  </button>
                  <button
                    style={{ marginTop: '10px', marginLeft: '10px', cursor: 'pointer' }}
                    onClick={() => {
                      if (typeof onOpenReviewModal === 'function') {
                        onOpenReviewModal(site);
                      } else {
                        console.error('onOpenReviewModal is not a function');
                      }
                    }}
                  >
                    Write Review
                  </button>
                </div>
              </Popup>
            </Marker>
          ))
        ) : (
          <p style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            No sites to display. Try adjusting the search or category.
          </p>
        )}
        {visitedSites.map((site) => (
          <Marker
            key={`visited-${site._id}`}
            position={[site.location.lat, site.location.lng]}
            icon={visitedIcon}
          >
            <Popup>
              <div>
                <strong>{site.name} (Visited)</strong><br />
                Category: {site.category}<br />
                {site.raw_properties?.opening_hours && (
                  <>
                    <strong>Opening Hours:</strong><br />
                    <em>{site.raw_properties.opening_hours}</em><br />
                  </>
                )}
                {site.raw_properties?.phone && (
                  <>
                    <strong>Phone:</strong> {site.raw_properties.phone}<br />
                  </>
                )}
                {site.website && (
                  <a
                    href={site.website}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-block', marginTop: 5 }}
                  >
                    Visit Website
                  </a>
                )}
                {site.reviews?.length > 0 && (
                  <>
                    <br />
                    <strong>Reviews:</strong><br />
                    {site.reviews.map((review) => (
                      <p key={review._id}>Rating: {review.rating}/5 - {review.text}</p>
                    ))}
                  </>
                )}
                <br />
                <button
                  style={{ marginTop: '10px', cursor: 'pointer' }}
                  onClick={() => toggleFavorite(site._id)}
                >
                  {favorites.includes(site._id) ? 'Remove from Favorites' : 'Add to Favorites'}
                </button>
                <button
                  style={{ marginTop: '10px', marginLeft: '10px', cursor: 'pointer' }}
                  onClick={() => handleGetDirections(site)}
                >
                  Get Directions
                </button>
                <button
                  style={{ marginTop: '10px', marginLeft: '10px', cursor: 'pointer' }}
                  onClick={() => {
                    if (typeof onOpenReviewModal === 'function') {
                      onOpenReviewModal(site);
                    } else {
                      console.error('onOpenReviewModal is not a function');
                    }
                  }}
                >
                  Write Review
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}