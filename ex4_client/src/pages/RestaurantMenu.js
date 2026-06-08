import React from 'react';
import { useParams } from 'react-router-dom';
import FoodItemCard from '../components/FoodItemCard';

function RestaurantMenu({ isDarkMode, addToCart }) {
  const { id } = useParams();

  // EXACT match to the Assignment 3 Backend Models
  const dummyRestaurants = [
    {
      id: "1",
      name: "Burger Joint",
      averageRating: 4.8,
      isKosher: false,
      reviews: 124,
      products: [
        { id: "101", restaurantId: "1", name: "Classic Burger", description: "Beef patty, lettuce, tomato, house sauce.", price: 45 },
        { id: "102", restaurantId: "1", name: "French Fries", description: "Crispy golden fries.", price: 15 }
      ]
    },
    {
      id: "2",
      name: "Sushi Master",
      averageRating: 4.9,
      isKosher: true,
      reviews: 89,
      products: [
        { id: "201", restaurantId: "2", name: "Spicy Tuna Roll", description: "Tuna, spicy mayo, cucumber.", price: 35 },
        { id: "202", restaurantId: "2", name: "Edamame", description: "Steamed soybeans with sea salt.", price: 18 }
      ]
    },
    {
      id: "3",
      name: "Pizza Napoli",
      averageRating: 4.6,
      isKosher: false,
      reviews: 210,
      products: [
        { id: "301", restaurantId: "3", name: "Margherita Pizza", description: "Classic tomato sauce, fresh mozzarella, basil.", price: 55 },
        { id: "302", restaurantId: "3", name: "Garlic Bread", description: "Oven-baked bread with garlic butter and herbs.", price: 22 }
      ]
    }
  ];

  // Note: Backend uses string IDs (String(nextRestId++)), so we don't need parseInt here
  const restaurant = dummyRestaurants.find(r => r.id === id); 

  if (!restaurant) {
    return <div className="container mt-5"><h2>Restaurant not found</h2></div>;
  }

  return (
    <div className={isDarkMode ? 'text-white' : 'text-dark'}>
      
      {/* Clean Text Header (No Images) */}
      <div className={`py-5 mb-4 border-bottom ${isDarkMode ? 'bg-dark border-secondary' : 'bg-white border-light'}`}>
        <div className="container">
          <h1 className="fw-bold display-4 mb-2">{restaurant.name}</h1>
          
          <div className="d-flex align-items-center gap-3 fw-semibold">
            <span className="badge bg-primary rounded-pill fs-6 px-3 py-2">{restaurant.averageRating} ★</span>
            <span className={isDarkMode ? 'text-light' : 'text-muted'}>({restaurant.reviews} reviews)</span>
            
            {/* If the restaurant is kosher, show a green badge */}
            {restaurant.isKosher && (
              <span className="badge bg-success rounded-pill px-3 py-2">Kosher</span>
            )}
          </div>
        </div>
      </div>

      {/* Straightforward Menu Grid */}
      <div className="container mb-5">
        <h3 className="fw-bold mb-4">Menu</h3>
        
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {restaurant.products.map(product => (
            <div className="col" key={product.id}>
              <FoodItemCard 
                name={product.name}
                description={product.description}
                price={product.price}
                isDarkMode={isDarkMode}
                onAdd={() => addToCart(product)}
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default RestaurantMenu;