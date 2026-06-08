import React from 'react';
import { Link } from 'react-router-dom';

function Header({ toggleTheme, isDarkMode, openCart, cartItemCount }) {
  return (
    <nav className={`navbar navbar-expand-md sticky-top py-3 shadow-sm ${isDarkMode ? 'navbar-dark bg-dark border-bottom border-secondary' : 'navbar-light bg-white'}`}>
      <div className="container">
        
        {/* Logo */}
        <Link className="navbar-brand text-primary fw-bold fs-3" to="/">
          WoltClone
        </Link>

        {/* Search Bar - Centered */}
        <div className="d-none d-md-block mx-4 flex-grow-1" style={{ maxWidth: '500px' }}>
          <div className="input-group">
            <input 
              type="text" 
              className={`form-control border-0 rounded-pill px-4 py-2 ${isDarkMode ? 'bg-secondary text-white' : 'bg-light text-dark'}`} 
              placeholder="Search for restaurants..." 
            />
          </div>
        </div>

        {/* User Actions */}
        <div className="d-flex align-items-center gap-3">
          
          {/* Exactly ONE Light/Dark Mode Toggle */}
          <button 
            onClick={toggleTheme} 
            className={`btn rounded-circle shadow-sm d-flex align-items-center justify-content-center ${isDarkMode ? 'btn-secondary text-light' : 'btn-light text-dark'}`} 
            style={{ width: '40px', height: '40px' }}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          
          <Link to="/orders" className={`btn fw-semibold ${isDarkMode ? 'text-light' : 'text-secondary'}`}>Orders</Link>
          
          {/* The Cart Button with a dynamic notification badge */}
          <button onClick={openCart} className="btn btn-primary fw-semibold position-relative">
            Cart
            {cartItemCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {cartItemCount}
              </span>
            )}
          </button>
          
          <span className={`d-none d-md-inline ${isDarkMode ? 'text-secondary' : 'text-muted'}`}>|</span>
          <Link to="/login" className={`btn fw-semibold d-none d-md-inline ${isDarkMode ? 'text-light' : 'text-dark'}`}>Log in</Link>
          <Link to="/register" className="btn btn-primary fw-semibold px-4 rounded-pill d-none d-md-inline">Sign up</Link>
        </div>
      </div>
    </nav>
  );
}

export default Header;