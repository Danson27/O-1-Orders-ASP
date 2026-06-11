import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile({ isDarkMode }) {
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem('currentUserId');

  // --- State Management ---
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [restaurants, setRestaurants] = useState([]);
  
  // --- Review States ---
  const [reviewRestId, setReviewRestId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  // --- 1. Figure out which restaurants they can review ---
  // We use a Set to remove duplicates (so if they ordered Japanika 3 times, it only shows up once)
  const orderedRestaurantIds = [...new Set(orders.map(o => String(o.restaurantId)))];
  
  // Map those IDs back to the full restaurant objects
  const eligibleRestaurants = orderedRestaurantIds
    .map(id => restaurants.find(r => String(r.id) === id))
    .filter(Boolean); // removes any nulls/undefined

  // --- Fetch Initial Data ---
  useEffect(() => {
    if (!currentUserId) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        // 1. Fetch User Details
        const userRes = await fetch(`http://localhost:3000/api/users/${currentUserId}`, {
          headers: { 'user-id': currentUserId } 
        });
        if (userRes.ok) {
          setUser(await userRes.json());
        }

        // 2. Fetch User Orders & Restaurants
        const ordersRes = await fetch('http://localhost:3000/api/orders', {
          headers: { 'user-id': currentUserId } 
        });
        const restRes = await fetch('http://localhost:3000/api/restaurants');

        if (ordersRes.ok && restRes.ok) {
          const ordersData = await ordersRes.json();
          const restData = await restRes.json();
          
          const myOrders = ordersData.filter(o => String(o.userId) === String(currentUserId));
          setOrders(myOrders.reverse()); 
          setRestaurants(restData); 
        }
      } catch (error) {
        console.error("Failed to load profile data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [currentUserId, navigate]);

  // --- Handlers ---
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewRestId) return alert("Please select a restaurant to review.");

    try {
      const res = await fetch(`http://localhost:3000/api/restaurants/${reviewRestId}/rate`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': currentUserId 
        },
        body: JSON.stringify({ rating: reviewRating })
      });

      if (res.ok) {
        alert("Thank you for your review!");
        setReviewRestId(''); // Reset form
        setReviewRating(5);  // Reset stars
        // Optional: you could re-fetch restaurants here if you want
      } else {
        alert("Failed to submit review.");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUserId');
    navigate('/login');
  };

  // --- Calculations ---
  const totalSpent = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

  // --- Render logic ---
  if (isLoading) return <div className="text-center mt-5">Loading profile...</div>;
  if (!user) return (
    <div className="text-center mt-5">
      <h4 className="text-danger mb-3">Error loading profile.</h4>
      <button className="btn btn-primary" onClick={handleLogout}>Return to Login</button>
    </div>
  );

  return (
    <div className="container mt-5 mb-5" style={{ maxWidth: '800px' }}>
      <div className="row">
        
        {/* Left Column: Profile Card */}
        <div className="col-md-4 mb-4">
          <div className={`card shadow-sm ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
            <div className="card-body text-center">
              
              {/* Profile Picture Display / Fallback */}
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3 shadow-sm"
                style={{ width: '120px', height: '120px', fontSize: '3.5rem', overflow: 'hidden', border: '3px solid #00c2e8' }}
              >
                {user.profilePic ? (
                  <img src={`http://localhost:3000/${user.profilePic}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user.name ? user.name.charAt(0).toUpperCase() : '👤'
                )}
              </div>
              
              <h4 className="card-title fw-bold">{user.name}</h4>
              <p className="text-muted mb-4">@{user.username}</p>
              
              <button className="btn btn-danger w-100 fw-bold shadow-sm" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Info, Stats, & Reviews */}
        <div className="col-md-8">
          
          {/* 1. View Details */}
          <div className={`card shadow-sm mb-4 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
            <div className="card-body">
              <h5 className="card-title mb-4 border-bottom pb-2 fw-bold">Account Details</h5>
              
              <div className="row mb-3">
                <div className="col-sm-4 text-muted fw-semibold">Display Name</div>
                <div className="col-sm-8 fw-medium">{user.name}</div>
              </div>
              <div className="row mb-3">
                <div className="col-sm-4 text-muted fw-semibold">Phone Number</div>
                <div className="col-sm-8 fw-medium">{user.phone}</div>
              </div>
              <div className="row mb-3">
                <div className="col-sm-4 text-muted fw-semibold">Delivery Address</div>
                <div className="col-sm-8 fw-medium">{user.address}</div>
              </div>
            </div>
          </div>

          {/* 2. Stats & Orders */}
          <div className={`card shadow-sm mb-4 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
            <div className="card-body">
              <h5 className="card-title mb-4 border-bottom pb-2 fw-bold">Order History</h5>
              
              <div className={`d-flex justify-content-between mb-4 p-3 rounded shadow-sm ${isDarkMode ? 'bg-dark border border-secondary' : 'bg-light'}`}>
                <div><span className="text-muted me-2">Total Orders:</span> <span className="fw-bold fs-5">{orders.length}</span></div>
                <div><span className="text-muted me-2">Total Spent:</span> <span className="fw-bold text-primary fs-5">₪{totalSpent.toFixed(2)}</span></div>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-4">
                  <span className="fs-1 d-block mb-2">🛍️</span>
                  <p className="text-muted">You haven't placed any orders yet.</p>
                </div>
              ) : (
                <ul className="list-group list-group-flush">
                  {orders.map((order, idx) => {
                    const restaurant = restaurants.find(r => String(r.id) === String(order.restaurantId));
                    const restaurantName = restaurant ? restaurant.name : `Order #${order.id}`;

                    return (
                      <li key={order.id || idx} className={`list-group-item d-flex justify-content-between align-items-center px-0 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
                        <div>
                          <strong className="d-block">{restaurantName}</strong> 
                          <small className="text-muted">{order.items?.length || 0} items</small>
                        </div>
                        <span className="badge bg-primary rounded-pill fs-6 px-3 py-2 shadow-sm">₪{Number(order.total).toFixed(2)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* 3. NEW: Leave a Review Card */}
          {eligibleRestaurants.length > 0 && (
            <div className={`card shadow-sm ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
              <div className="card-body">
                <h5 className="card-title mb-3 border-bottom pb-2 fw-bold text-primary">
                  ⭐ Rate Your Experience
                </h5>
                <p className={`small mb-4 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                  You can only review restaurants you have previously ordered from.
                </p>
                
                <form onSubmit={handleReviewSubmit}>
                  
                  {/* Dropdown of only eligible restaurants */}
                  <select 
                    className={`form-select mb-4 shadow-sm ${isDarkMode ? 'bg-dark text-white border-secondary' : ''}`}
                    value={reviewRestId} 
                    onChange={e => setReviewRestId(e.target.value)} 
                    required
                  >
                    <option value="" disabled>Select a restaurant...</option>
                    {eligibleRestaurants.map(rest => (
                      <option key={rest.id} value={rest.id}>{rest.name}</option>
                    ))}
                  </select>

                  {/* 1-5 Star Rating Selector */}
                  <div className="mb-4 d-flex align-items-center">
                    <label className="form-label fw-bold me-3 mb-0">Rating:</label>
                    <div className="btn-group shadow-sm" role="group">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button 
                          type="button"
                          key={num}
                          onClick={() => setReviewRating(num)}
                          className={`btn ${reviewRating === num ? 'btn-warning text-dark fw-bold' : (isDarkMode ? 'btn-outline-light' : 'btn-outline-secondary')}`}
                        >
                          {num} {reviewRating === num ? '★' : '☆'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary w-100 fw-bold shadow-sm rounded-pill py-2">
                    Submit Review
                  </button>
                </form>

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Profile;