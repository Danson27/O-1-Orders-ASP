import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import RestaurantMenu from './pages/RestaurantMenu';
import Orders from './pages/Orders';
import Cart from './components/Cart'; // 1. Import your new Cart drawer

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- NEW: Global Cart State ---
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const addToCart = (item) => {
    // This takes all existing cart items (...cartItems), adds the new item to the end, and updates the state
    setCartItems([...cartItems, item]);
  };

  // A temporary placeholder until we connect to the Assignment 3 backend
  const handleCheckout = () => {
    alert("Checkout clicked! This will send data to the backend soon.");
    setCartItems([]); // Clears the cart after checkout
    setIsCartOpen(false);
  };

  return (
    <BrowserRouter>
      <div className={`min-vh-100 pb-5 ${isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}`}>
        
        {/* Pass the openCart function and the item count to the Header */}
        <Header 
          toggleTheme={toggleTheme} 
          isDarkMode={isDarkMode} 
          openCart={openCart} 
          cartItemCount={cartItems.length} 
        />
        
        <Routes>
          <Route path="/" element={<Home isDarkMode={isDarkMode} />} />
          
          {/* The single, correct Menu route with the addToCart prop included */}
          <Route path="/restaurant/:id" element={<RestaurantMenu isDarkMode={isDarkMode} addToCart={addToCart} />} />
          
          <Route path="/orders" element={<Orders isDarkMode={isDarkMode} />} />
          <Route path="/login" element={<div className="container mt-5"><h2>Login Page Placeholder</h2></div>} />
          <Route path="/register" element={<div className="container mt-5"><h2>Register Page Placeholder</h2></div>} />
        </Routes>

        {/* 2. The Conditional Cart: Only draws on the screen if isCartOpen is true */}
        {isCartOpen && (
          <Cart 
            cartItems={cartItems} 
            isDarkMode={isDarkMode} 
            closeCart={closeCart} 
            handleCheckout={handleCheckout} 
          />
        )}

      </div>
    </BrowserRouter>
  );
}

export default App;