import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';

function Home({ isDarkMode, searchQuery }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch ALL restaurants once when the page loads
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
  }, []); // Notice the empty array [] - it only runs once now!

  // 2. THE FIX: Filter the restaurants right here in React!
  // If searchQuery is empty, it returns everything. If you type "chip", it only keeps matches.
  const filteredRestaurants = restaurants.filter(restaurant => 
    restaurant.name.toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  if (loading) {
    return <div className="container mt-4"><h2>Loading restaurants...</h2></div>;
  }

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4">Recommended for you</h2>
      
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {/* 3. We map over filteredRestaurants instead of the raw restaurants array */}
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
              />
            </Link>
          </div>
        ))}
        {/* Show a message if no restaurants match the search */}
        {filteredRestaurants.length === 0 && (
          <div className="col-12 mt-4 text-center">
            {/* Added a dynamic class to switch to 'text-light' when in dark mode */}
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