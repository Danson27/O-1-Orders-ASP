import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';

function Home({ isDarkMode }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/restaurants');
        if (response.ok) {
          const data = await response.json();
          setRestaurants(data);
        }
      } catch (error) {
        console.error("Failed to fetch restaurants:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  if (loading) {
    return <div className="container mt-4"><h2>Loading restaurants...</h2></div>;
  }

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4">Recommended for you</h2>
      
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {restaurants.map((restaurant) => (
          <div className="col" key={restaurant.id}>
            <Link to={`/restaurant/${restaurant.id}`} className="text-decoration-none">
              <RestaurantCard 
                name={restaurant.name}
                address={restaurant.address}
                averageRating={restaurant.averageRating}
                reviews={restaurant.reviews}
                isKosher={restaurant.isKosher}
                isDarkMode={isDarkMode}
              />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;