import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="p-4 bg-gray-100 shadow-md space-x-4">
      <Link to="/map" className="text-blue-500 hover:underline">Map</Link>
      <Link to="/favorites" className="text-blue-500 hover:underline">Favorites</Link>
      <button onClick={handleLogout} className="text-red-500 hover:underline">Logout</button>
    </nav>
  );
}
