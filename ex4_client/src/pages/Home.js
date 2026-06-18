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

        console.log("HOME CURRENT USER:", user);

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

        restaurantsWithDistance.sort((a, b) => {
          if (a.distanceKm === null) return 1;
          if (b.distanceKm === null) return -1;
          return a.distanceKm - b.distanceKm;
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

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>Loading restaurants...</h2>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4">Recommended for you</h2>

      {locationMessage && (
        <div className="alert alert-warning">
          {locationMessage}
        </div>
      )}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {filteredRestaurants.map((restaurant) => (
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

        {filteredRestaurants.length === 0 && (
          <div className="col-12 mt-4 text-center">
            <h4 className={isDarkMode ? "text-light" : "text-muted"}>
              No restaurants found matching "{searchQuery || ''}"
            </h4>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;