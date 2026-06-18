// src/components/FilterBar.js
import React from 'react';

function FilterBar({ isDarkMode, filterKosher, setFilterKosher, sortBy, setSortBy }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 border-bottom pb-3 gap-3">
      <h2 className={`fw-bold m-0 ${isDarkMode ? 'text-light' : 'text-dark'}`}>
        Recommended for you
      </h2>
      
      <div className="d-flex align-items-center gap-4">
        
        {/* Kosher Switch */}
        <div className="form-check form-switch d-flex align-items-center m-0">
          <input 
            className="form-check-input me-2" 
            type="checkbox" 
            id="kosherSwitch" 
            checked={filterKosher} 
            onChange={(e) => setFilterKosher(e.target.checked)} 
            style={{ cursor: 'pointer', marginTop: 0 }}
          />
          <label 
            className="form-check-label fw-bold mb-0" 
            htmlFor="kosherSwitch" 
            style={{ cursor: 'pointer', color: isDarkMode ? '#f8f9fa' : '#212529' }}
          >
            ✡️ Kosher Only
          </label>
        </div>

        {/* Sort Dropdown */}
        <select 
          className={`form-select w-auto shadow-sm fw-bold ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="distance">📍 Closest to Me</option>
          <option value="ratingDesc">⭐ Rating (High to Low)</option>
          <option value="ratingAsc">⭐ Rating (Low to High)</option>
        </select>
      </div>
    </div>
  );
}

export default FilterBar;