import React from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';

function Home({ isDarkMode }) {
  // EXACT match to the Assignment 3 Backend Models
  const dummyRestaurants = [
    { id: "1", name: "Burger Joint", averageRating: 4.8, isKosher: false, reviews: 124 },
    { id: "2", name: "Sushi Master", averageRating: 4.9, isKosher: true, reviews: 89 },
    { id: "3", name: "Pizza Napoli", averageRating: 4.6, isKosher: false, reviews: 210 }
  ];

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4">Recommended for you</h2>
      
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {dummyRestaurants.map((restaurant) => (
          <div className="col" key={restaurant.id}>
            <Link to={`/restaurant/${restaurant.id}`} className="text-decoration-none">
              <RestaurantCard 
                name={restaurant.name}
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