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

function Home({ isDarkMode, searchQuery }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState('');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/restaurants');

        if (response.ok) {
          const data = await response.json();

          const userLatitude = Number(localStorage.getItem('userLatitude'));
          const userLongitude = Number(localStorage.getItem('userLongitude'));

          if (
            !Number.isNaN(userLatitude) &&
            !Number.isNaN(userLongitude)
          ) {
            const restaurantsWithDistance = data.map((restaurant) => {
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
          } else {
            setLocationMessage('No delivery location found. Showing default restaurant order.');
            setRestaurants(data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch restaurants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  if (loading) {
    return <div className="container mt-4"><h2>Loading restaurants...</h2></div>;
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
              No restaurants found matching "{searchQuery}"
            </h4>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;