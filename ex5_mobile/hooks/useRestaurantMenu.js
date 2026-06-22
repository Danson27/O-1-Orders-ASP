import { useState, useEffect } from 'react';

export const useRestaurantMenu = (id) => {
  const [restaurant, setRestaurant] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TEMPORARY BYPASS: Mocking Dan's /api/restaurants/:id/products route
    const fetchMockMenu = () => {
      setRestaurant({
        id: id,
        name: id == 3 ? "Mutex Shawarma" : "O(1) Burgers", // Just a quick mock match
        address: "123 Algorithm Blvd",
        averageRating: 4.5,
      });

      setProducts([
        { id: 101, name: "Classic Burger", description: "O(1) time complexity to eat. Juicy beef patty.", price: 14.99 },
        { id: 102, name: "Truffle Fries", description: "Crispy fries with parmesan and truffle oil.", price: 6.99 },
        { id: 103, name: "Binary Beverage", description: "It's either Coke or Pepsi, you don't get to choose.", price: 2.99 }
      ]);
      
      setLoading(false);
    };

    setTimeout(fetchMockMenu, 500);
  }, [id]);

  return { restaurant, products, loading };
};