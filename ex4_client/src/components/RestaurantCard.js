import React from 'react';

function RestaurantCard({ 
  name, 
  address, 
  averageRating, 
  reviews, 
  isKosher, 
  isDarkMode,
  distanceKm 
}) {
  return (
    <div className={`card h-100 shadow-sm border-0 ${isDarkMode ? 'bg-secondary text-white' : 'bg-white text-dark'}`}>
      <div className="card-body p-4">
        
        <h5 className="card-title fw-bold fs-4 mb-3">{name}</h5>

        {address && (
          <p className={`card-text mb-2 ${isDarkMode ? 'text-light' : 'text-muted'}`} style={{ opacity: 0.8 }}>
            <small>📍 {address}</small>
          </p>
        )}

        {distanceKm !== null && distanceKm !== undefined && (
          <p className={`card-text mb-3 ${isDarkMode ? 'text-light' : 'text-muted'}`} style={{ opacity: 0.8 }}>
            <small>🚗 {distanceKm.toFixed(1)} km away</small>
          </p>
        )}

        <div className="d-flex align-items-center mb-3">
          <span className="badge bg-primary rounded-pill me-2 fs-6">{averageRating} ★</span>
          <span className={isDarkMode ? 'text-light' : 'text-muted'}>({reviews} reviews)</span>
        </div>

        {isKosher && (
          <span className="badge bg-success rounded-pill px-3 py-2">Kosher</span>
        )}

      </div>
    </div>
  );
}

export default RestaurantCard;