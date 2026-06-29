import { createContext, useState, useContext } from 'react';

// 1. Create the Context (the empty shell)
const CartContext = createContext();

// 2. Create the Provider (the engine that manages the data)
export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product, restaurant) => {
    setCart((currentCart) => {
      // Check if item is already in cart using the correct MongoDB _id
      const existingItem = currentCart.find(item => item._id === product._id);
      
      if (existingItem) {
        return currentCart.map(item => 
          item._id === product._id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      
      // If it's new, add it with the restaurantId attached!
      return [...currentCart, { 
        ...product, 
        quantity: 1, 
        restaurantName: restaurant.name, 
        restaurantId: restaurant._id // <-- This is what was missing!
      }];
    });
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

// 3. Create a custom hook so your screens can easily grab the cart data
export const useCart = () => useContext(CartContext);