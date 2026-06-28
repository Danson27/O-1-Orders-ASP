import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import FoodItemCard from '../components/FoodItemCard';

function RestaurantMenu({ isDarkMode, addToCart }) {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        // Fetch restaurant details and products concurrently
        const [resResponse, prodResponse] = await Promise.all([
          fetch(`http://localhost:3000/api/restaurants/${id}`),
          fetch(`http://localhost:3000/api/restaurants/${id}/products`)
        ]);

        if (resResponse.ok) {
          const resData = await resResponse.json();
          const productsData = prodResponse.ok ? await prodResponse.json() : (resData.products || []);

          setRestaurant({
            ...resData,
            products: productsData
          });
        }
      } catch (error) {
        console.error("Failed to fetch menu:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [id]);

  if (loading) {
    return <div className="container mt-5"><h2>Loading Menu...</h2></div>;
  }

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
            <div className="col" key={product._id}>
              <FoodItemCard 
                name={product.name}
                description={product.description}
                price={product.price}
                isDarkMode={isDarkMode}
                onAdd={() => addToCart({ ...product, restaurantId: id })}
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default RestaurantMenu;