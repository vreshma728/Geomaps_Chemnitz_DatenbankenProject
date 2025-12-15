import React from 'react';
import { useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  return (
    <>
      {location.pathname === '/map' && <h1>Cultural Sites Explorer</h1>}
    </>
  );
};

export default Header;