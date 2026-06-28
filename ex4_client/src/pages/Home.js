import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';


import FilterBar from '../components/FilterBar';
// Import custom hook
import { useRestaurants } from '../hooks/useRestaurants'; 

function Home({ isDarkMode, searchQuery }) {
  
  // UI States stay here
  const [sortBy, setSortBy] = useState('distance'); 
  const [filterKosher, setFilterKosher] = useState(false); 

  // Call the hook! One line of code does 100 lines of work.
  const { processedRestaurants, loading, locationMessage } = useRestaurants(searchQuery, filterKosher, sortBy);

  if (loading) {
    return <div className="container mt-4"><h2>Loading restaurants...</h2></div>;
  }

  // the Return block stays exactly the same
  return (
    <div className="container mt-4">
      <FilterBar
        isDarkMode={isDarkMode}
        filterKosher={filterKosher}
        setFilterKosher={setFilterKosher}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />
      {locationMessage && (
        <div className="alert alert-warning shadow-sm">
          {locationMessage}
        </div>
      )}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {processedRestaurants.map((restaurant) => (
          <div className="col" key={restaurant._id}>
            <Link to={`/restaurant/${restaurant._id}`} className="text-decoration-none">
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