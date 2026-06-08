import React from 'react';

function FoodItemCard({ name, description, price, isDarkMode, onAdd }) {
  return (
    <div className={`card h-100 border-0 shadow-sm ${isDarkMode ? 'bg-dark text-white border border-secondary' : 'bg-white text-dark border-0'}`}>
      <div className="card-body d-flex flex-column h-100">
        
        <h5 className="card-title fw-bold fs-6 mb-1">{name}</h5>
        
        <p className={`card-text small mb-3 flex-grow-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
          {description}
        </p>
        
        <div className="d-flex justify-content-between align-items-center mt-auto">
          {/* Number(price) ensures we can format it even if the server sends a string */}
          <span className="fw-bold text-primary fs-5">₪{Number(price).toFixed(2)}</span>
          <button className="btn btn-outline-primary rounded-circle fw-bold d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px'}} onClick={onAdd}>
            +
          </button>
        </div>

      </div>
    </div>
  );
}

export default FoodItemCard;