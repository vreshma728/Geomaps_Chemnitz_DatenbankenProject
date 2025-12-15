import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

export default function SiteDetail() {
  const { id } = useParams();
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get(`/sites/${id}`)
      .then(res => {
        console.log('Site detail fetched:', res.data); // Debug log
        setSite(res.data);
      })
      .catch(err => {
        console.error('Error fetching site detail:', err);
        setError('Failed to load site details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!site) return <div>Site not found.</div>;

  return (
    <div>
      <h1>{site.name}</h1>
      <p>Category: {site.category}</p>
      <p>
        Website: <a href={site.website} target="_blank" rel="noreferrer">{site.website}</a>
      </p>
      <p>Location: Lat {site.location.lat}, Lng {site.location.lng}</p>
    </div>
  );
}