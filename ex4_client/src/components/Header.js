import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Header({ toggleTheme, isDarkMode, openCart, cartItemCount, setSearchQuery }) {
  const [profilePic, setProfilePic] = useState(null);
  const [localSearch, setLocalSearch] = useState('');
  
  // Grab the token suitcase
  const token = localStorage.getItem('token');
  
  let userRole = null;
  let currentUserId = null;

  // Unpack the suitcase if it exists!
  if (token) {
    try {
      // JWTs have 3 parts separated by dots. The middle part (index 1) holds the data.
      // 'atob' is a built-in browser function that decodes it!
      const payload = JSON.parse(atob(token.split('.')[1]));
      userRole = payload.role;
      currentUserId = payload.userId;
    } catch (e) {
      console.error("Failed to decode token", e);
    }
  }
  // Fetch the user's profile picture when the Header loads
  useEffect(() => {
    if (currentUserId && token) {
      const fetchUser = async () => {
        try {
          const response = await fetch(`http://localhost:3000/api/users/${currentUserId}`, {
            // FIXED: Updated to 'user-id' to match your backend security!
            'Authorization': `Bearer ${token}`
          });
          if (response.ok) {
            const data = await response.json();
            // If they have a picture, save the path. Otherwise, we'll use a fallback.
            if (data.profilePic) {
              setProfilePic(data.profilePic);
            }
          }
        } catch (error) {
          console.error("Failed to fetch user for header:", error);
        }
      };
      fetchUser();
    }
  }, [currentUserId, token]);

  return (
    <header className={`navbar navbar-expand-lg ${isDarkMode ? 'navbar-dark bg-dark border-bottom border-secondary' : 'navbar-light bg-white shadow-sm'} sticky-top`}>
      <div className="container">
        
        {/* Logo -> Links to Home */}
        <Link className="navbar-brand fw-bold text-primary fs-3" to="/">
          O(1) Orders
        </Link>

        {/* Center Search Bar - NOW WRAPPED IN A FORM */}
        <form 
          className="mx-auto" 
          style={{ maxWidth: '400px', width: '100%' }}
          onSubmit={(e) => {
            e.preventDefault(); // Prevents the page from refreshing when you hit Enter!
            setSearchQuery(localSearch); // Sends the typed word up to App.js
          }}
        >
          <input 
            type="text" 
            className={`form-control ${isDarkMode ? 'bg-secondary text-white border-dark' : 'bg-light border-0'}`} 
            placeholder="Search for restaurants..." 
            onChange={(e) => setLocalSearch(e.target.value)} // Only updates locally while typing
          />
        </form>

        {/* Right Side Controls */}
        <div className="d-flex align-items-center gap-3">
          
          {/* Dark Mode Toggle */}
          <button 
            onClick={toggleTheme} 
            className="btn btn-link text-decoration-none fs-5" 
            style={{ color: isDarkMode ? '#f1c40f' : '#2c3e50' }}
          >
            {isDarkMode ? '🌙' : '☀️'}
          </button>

          {/* THE FRONTEND GUARD: Only render this if the user is an admin! */}
          {userRole === 'admin' && (
            <Link to="/admin" className="text-decoration-none fw-bold text-danger">
              ⚙️ Admin
            </Link>
          )}

          {/* Orders Link */}
          <Link to="/orders" className={`text-decoration-none fw-semibold ${isDarkMode ? 'text-white' : 'text-dark'}`}>
            Orders
          </Link>

          {/* Cart Button */}
          <button onClick={openCart} className="btn btn-primary position-relative fw-bold px-4 rounded-pill">
            Cart
            {cartItemCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {cartItemCount}
              </span>
            )}
          </button>

          <div className="vr mx-2" style={{ height: '30px', alignSelf: 'center' }}></div>

          {/* REPLACED LOGIN/SIGNUP WITH PROFILE PICTURE */}
          <Link to="/profile" style={{ textDecoration: 'none' }}>
            <div 
              className="rounded-circle d-flex align-items-center justify-content-center bg-primary text-white border border-2 border-primary overflow-hidden shadow-sm"
              style={{ width: '45px', height: '45px', cursor: 'pointer' }}
            >
              {profilePic ? (
                <img 
                  src={`http://localhost:3000/${profilePic}?t=${new Date().getTime()}`} 
                  alt="Profile" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              ) : (
                <span className="fs-5">👤</span>
              )}
            </div>
          </Link>

        </div>
      </div>
    </header>
  );
}

export default Header;