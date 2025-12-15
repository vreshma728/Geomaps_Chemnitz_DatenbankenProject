import React, { useState, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MapView from './components/MapView';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import PrivateRoute from './components/PrivateRoute';
import FavoritesPage from './components/FavoritesPage';
import ReviewModal from './components/ReviewModal'; // New component
import './App.css';
import Header from './components/Header'; // New component

function AppContent({ onOpenReviewModal }) {
  const mapRef = useRef(null);

  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route
        path="/map"
        element={
          <PrivateRoute>
            <MapView
              mapRef={mapRef}
              onOpenReviewModal={onOpenReviewModal}
            />
          </PrivateRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <PrivateRoute>
            <FavoritesPage />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/map" replace />} />
    </Routes>
  );
}

export default function App() {
  const [reviewSite, setReviewSite] = useState(null);

  const handleOpenReviewModal = (site) => {
    console.log('Opening review modal for:', site?.name);
    setReviewSite(site);
  };

  const handleCloseReviewModal = () => {
    setReviewSite(null);
  };

  return (
    <Router>
      <div className="App">
        <Header />
        <AppContent onOpenReviewModal={handleOpenReviewModal} />
        {reviewSite && (
          <ReviewModal
            site={reviewSite}
            onClose={handleCloseReviewModal}
          />
        )}
      </div>
    </Router>
  );
}