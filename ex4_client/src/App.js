// test

// test

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Header from './components/Header';
import Home from './pages/Home';
import RestaurantMenu from './pages/RestaurantMenu';
import Orders from './pages/Orders';
import Cart from './components/Cart';
import Profile from './pages/Profile'; 
import Admin from './pages/Admin';

// CREATE the ProtectedRoute component
// This acts as a security checkpoint for your routes

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  let currentUserId = null;
  
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload.userId;
    } catch (e) {
      console.error("Failed to decode token", e);
    }
  }

  if (!currentUserId) {
    // If no user is found, redirect them immediately to /login
    return <Navigate to="/login" replace />;
  }
  
  // If they are logged in, let them proceed to the requested component
  return children;
}



// Create an inner component to handle layout and routing
// This allows us to safely use the useLocation() hook
function AppContent({ 
  isDarkMode, 
  toggleTheme, 
  cartItems, 
  isCartOpen, 
  openCart, 
  closeCart, 
  handleCheckout, 
  addToCart,
  searchQuery,
  setSearchQuery
}) {
  const location = useLocation();
  
  // Evaluates to true if the URL is exactly /login or /register
  const hideHeader = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className={isDarkMode ? 'bg-dark text-white min-vh-100' : 'bg-light text-dark min-vh-100'}>    
      {/* 3. Only render the Header if hideHeader is false */}
      {!hideHeader && (
        <Header 
          toggleTheme={toggleTheme} 
          isDarkMode={isDarkMode} 
          openCart={openCart} 
          cartItemCount={cartItems.length} 
          setSearchQuery={setSearchQuery}
        />
      )}
      
      <Routes>
        <Route path="/" element={<ProtectedRoute><Home isDarkMode={isDarkMode} searchQuery={searchQuery} setSearchQuery={setSearchQuery} /></ProtectedRoute>} />
        <Route path="/restaurant/:id" element={<RestaurantMenu isDarkMode={isDarkMode} addToCart={addToCart} />} />
        <Route path="/orders" element={<Orders isDarkMode={isDarkMode} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile isDarkMode={isDarkMode} />} />
        <Route path="/admin" element={<ProtectedRoute> <Admin isDarkMode={isDarkMode} /> </ProtectedRoute> } />
      </Routes>

      {isCartOpen && (
        <Cart 
          cartItems={cartItems} 
          isDarkMode={isDarkMode} 
          closeCart={closeCart} 
          handleCheckout={handleCheckout} 
        />
      )}
    </div>
  );
}

// 4. The Main App Component
function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('isDarkMode') === 'true';
  });
  useEffect(() => {
    localStorage.setItem('isDarkMode', isDarkMode);
  }, [isDarkMode]);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  
  const addToCart = (item) => {
    setCartItems([...cartItems, item]);
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    let currentUserId = null;
    
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        currentUserId = payload.userId;
      } catch (e) {
        console.error("Failed to decode token", e);
      }
    }

    if (!currentUserId) {
      alert("Please log in to place an order.");
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': currentUserId,
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: currentUserId,
          restaurantId: cartItems.length > 0 ? cartItems[0].restaurantId : null,
          items: cartItems,
          total: cartItems.reduce((acc, item) => acc + Number(item.price), 0)
        })
      });

      if (response.ok) {
        alert("Order placed successfully!");
        setCartItems([]);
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
      {/* Pass all state and functions down to the inner content wrapper */}
      <AppContent 
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        cartItems={cartItems}
        isCartOpen={isCartOpen}
        openCart={openCart}
        closeCart={closeCart}
        handleCheckout={handleCheckout}
        addToCart={addToCart}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </BrowserRouter>
  );
}

export default App;