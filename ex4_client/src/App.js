import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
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

  const handleCheckout = async () => {
    const currentUserId = localStorage.getItem('currentUserId');
    if (!currentUserId) {
      alert("Please log in to place an order.");
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUserId}`
        },
        body: JSON.stringify({
          userId: currentUserId,
          restaurantId: cartItems.length > 0 ? cartItems[0].restaurantId : null,
          items: cartItems.map(item => item.id), // Passing product IDs
          total: cartItems.reduce((acc, item) => acc + Number(item.price), 0)
        })
      });

      if (response.ok) {
        alert("Order placed successfully!");
        setCartItems([]); // Clears the cart after checkout
        setIsCartOpen(false);
      } else {
        alert("Failed to place order.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Network error while placing order.");
    }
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
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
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