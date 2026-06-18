import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;

  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function getCurrentUserIdFromToken() {
  const token = localStorage.getItem('token');

  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.userId;
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
}

function Home({ isDarkMode, searchQuery }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState('');

  // --- NEW: Sorting & Filtering States ---
  const [sortBy, setSortBy] = useState('distance'); 
  const [filterKosher, setFilterKosher] = useState(false); 

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const currentUserId = getCurrentUserIdFromToken();

        if (!token || !currentUserId) {
          setLocationMessage('No logged-in user found.');
          setLoading(false);
          return;
        }

        const [userRes, restaurantsRes] = await Promise.all([
          fetch(`http://localhost:3000/api/users/${currentUserId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'user-id': currentUserId
            }
          }),
          fetch('http://localhost:3000/api/restaurants')
        ]);

        if (!userRes.ok) {
          throw new Error("Failed to fetch current user");
        }

        if (!restaurantsRes.ok) {
          throw new Error("Failed to fetch restaurants");
        }

        const user = await userRes.json();
        const restaurantsData = await restaurantsRes.json();

        const userLatitude = Number(user.latitude);
        const userLongitude = Number(user.longitude);

        if (
          Number.isNaN(userLatitude) ||
          Number.isNaN(userLongitude)
        ) {
          setLocationMessage('No valid delivery coordinates found for this user.');
          setRestaurants(restaurantsData);
          return;
        }

        // Attach distances, but DO NOT sort here anymore!
        const restaurantsWithDistance = restaurantsData.map((restaurant) => {
          const restaurantLatitude = Number(restaurant.latitude);
          const restaurantLongitude = Number(restaurant.longitude);

          if (
            Number.isNaN(restaurantLatitude) ||
            Number.isNaN(restaurantLongitude)
          ) {
            return {
              ...restaurant,
              distanceKm: null
            };
          }

          return {
            ...restaurant,
            distanceKm: getDistanceKm(
              userLatitude,
              userLongitude,
              restaurantLatitude,
              restaurantLongitude
            )
          };
        });

        setRestaurants(restaurantsWithDistance);
      } catch (error) {
        console.error("Failed to load home data:", error);
        setLocationMessage('Could not calculate distances. Showing default order.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- NEW: Dynamic Filtering & Sorting Pipeline ---
  const processedRestaurants = restaurants
    .filter(restaurant =>
      // 1. Search Bar 
      restaurant.name.toLowerCase().includes((searchQuery || '').toLowerCase())
    )
    .filter(restaurant => 
      // 2. Kosher Toggle
      filterKosher ? restaurant.isKosher : true
    )
    .sort((a, b) => {
      // 3. Sorting Logic
      if (sortBy === 'distance') {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      } else if (sortBy === 'ratingDesc') {
        return (b.averageRating || 0) - (a.averageRating || 0); // High to Low
      } else if (sortBy === 'ratingAsc') {
        return (a.averageRating || 0) - (b.averageRating || 0); // Low to High
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>Loading restaurants...</h2>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      
      {/* --- NEW: Controls Header --- */}
      <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 border-bottom pb-3 gap-3">
        <h2 className={`fw-bold m-0 ${isDarkMode ? 'text-light' : 'text-dark'}`}>Recommended for you</h2>
        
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

      {locationMessage && (
        <div className="alert alert-warning shadow-sm">
          {locationMessage}
        </div>
      )}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {/* Make sure to map over processedRestaurants! */}
        {processedRestaurants.map((restaurant) => (
          <div className="col" key={restaurant.id}>
            <Link to={`/restaurant/${restaurant.id}`} className="text-decoration-none">
              <RestaurantCard
                name={restaurant.name}
                address={restaurant.address}
                averageRating={restaurant.averageRating}
                reviews={restaurant.reviews}
                isKosher={restaurant.isKosher}
                isDarkMode={isDarkMode}
                distanceKm={restaurant.distanceKm}
              />
            </Link>
          </div>
        ))}

        {processedRestaurants.length === 0 && (
          <div className="col-12 mt-4 text-center">
            <h4 className={isDarkMode ? "text-light" : "text-muted"}>
              No restaurants found matching your filters.
            </h4>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;