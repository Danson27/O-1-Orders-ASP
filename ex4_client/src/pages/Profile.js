import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile({ isDarkMode }) {
  const navigate = useNavigate();
// --- THE NEW JWT UNPACKER ---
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

  // --- State Management ---
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [restaurants, setRestaurants] = useState([]);
  
  // --- Review States ---
  const [reviewRestId, setReviewRestId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  // --- Inline Edit States ---
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', phone: '', address: '' });

  // --- 1. Figure out which restaurants they can review ---
  const orderedRestaurantIds = [...new Set(orders.map(o => String(o.restaurantId)))];
  const eligibleRestaurants = orderedRestaurantIds
    .map(id => restaurants.find(r => String(r.id) === id))
    .filter(Boolean);

  // --- Fetch Initial Data ---
  useEffect(() => {
    // BOUNCER: Kick to login if no token or decode failed
    if (!token || !currentUserId) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        const userRes = await fetch(`http://localhost:3000/api/users/${currentUserId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (userRes.ok) setUser(await userRes.json());

        const ordersRes = await fetch('http://localhost:3000/api/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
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
          'user-id': currentUserId,
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating: reviewRating })
      });

      if (res.ok) {
        alert("Thank you for your review!");
        setReviewRestId('');
        setReviewRating(5);  
      } else {
        alert("Failed to submit review.");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // --- Inline Edit Handlers ---
  const handleEditClick = () => {
    setEditForm({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || ''
    });
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    try {
      const res = await fetch(`http://localhost:3000/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': String(user.id), // Forced string conversion to pass Dan's check
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser); 
        setIsEditing(false);  
      } else {
        alert("Failed to update profile. Check the console for details.");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Network error.");
    }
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
              
              <h4 className="card-title fw-bold d-flex align-items-center justify-content-center gap-2 mb-1">
                {user.name}
                {user.role === 'admin' && (
                  <span className="badge bg-warning text-dark fs-6 rounded-pill shadow-sm" style={{ fontSize: '0.75rem' }}>
                    👑 Admin
                  </span>
                )}
              </h4>              
              
              
              
              <p className="text-muted mb-4">@{user.username}</p>
              
              <button className="btn btn-danger w-100 fw-bold shadow-sm" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Info, Stats, & Reviews */}
        <div className="col-md-8">
          
          {/* 1. UPDATED: View / Edit Details */}
          <div className={`card shadow-sm mb-4 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
            <div className="card-body">
              
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
                <h5 className="card-title mb-0 fw-bold">Account Details</h5>
                {/* The Magical Toggle Buttons */}
                {!isEditing ? (
                  // Swaps to a solid bright blue button in dark mode!
                  <button className={`btn btn-sm ${isDarkMode ? 'btn-primary text-white' : 'btn-outline-primary'}`} onClick={handleEditClick}>
                    Edit Profile
                  </button>
                ) : (
                  <div>
                    <button className="btn btn-sm btn-success fw-bold me-2" onClick={handleSaveProfile}>Save</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
                )}
              </div>
              
              <div className="row mb-3 align-items-center">
                <div className="col-sm-4 text-muted fw-semibold">Display Name</div>
                <div className="col-sm-8 fw-medium">
                  {isEditing ? (
                    <input type="text" className={`form-control form-control-sm ${isDarkMode ? 'bg-dark text-white border-secondary' : ''}`}
                      value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                  ) : (
                    user.name || 'Not provided'
                  )}
                </div>
              </div>
              
              <div className="row mb-3 align-items-center">
                <div className="col-sm-4 text-muted fw-semibold">Phone Number</div>
                <div className="col-sm-8 fw-medium">
                  {isEditing ? (
                    <input type="text" className={`form-control form-control-sm ${isDarkMode ? 'bg-dark text-white border-secondary' : ''}`}
                      value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} />
                  ) : (
                    user.phone || 'Not provided'
                  )}
                </div>
              </div>
              
              <div className="row mb-3 align-items-center">
                <div className="col-sm-4 text-muted fw-semibold">Delivery Address</div>
                <div className="col-sm-8 fw-medium">
                  {isEditing ? (
                    <input type="text" className={`form-control form-control-sm ${isDarkMode ? 'bg-dark text-white border-secondary' : ''}`}
                      value={editForm.address} onChange={e => setEditForm({...editForm, address: e.target.value})} />
                  ) : (
                    user.address || 'Not provided'
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* 2. Stats & Orders */}
          <div className={`card shadow-sm mb-4 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
            <div className="card-body">
              <h5 className="card-title mb-4 border-bottom pb-2 fw-bold">Order History</h5>
              
              <div className={`d-flex justify-content-between mb-4 p-3 rounded shadow-sm ${isDarkMode ? 'bg-dark border border-secondary' : 'bg-light'}`}>
                <div>
                  {/* Swapped text-muted for dynamic color */}
                  <span className={`me-2 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Total Orders:</span> 
                  <span className="fw-bold fs-5">{orders.length}</span>
                </div>
                <div>
                  {/* Swapped text-muted for dynamic color */}
                  <span className={`me-2 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Total Spent:</span> 
                  <span className="fw-bold text-primary fs-5">₪{totalSpent.toFixed(2)}</span>
                </div>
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

          {/* 3. Leave a Review Card */}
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