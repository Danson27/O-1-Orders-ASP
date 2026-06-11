import React, { useState, useEffect } from 'react';

function Admin({ isDarkMode }) {
  const currentUserId = localStorage.getItem('currentUserId');
  
  // --- Data States ---
  const [pendingOrders, setPendingOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  // --- Form 1 States (Expanded Restaurant) ---
  const [restForm, setRestForm] = useState({
    name: '',
    address: '',
    averageRating: '',
    reviews: '',
    isKosher: false
  });

  // --- Form 2 States (Menu Item) ---
  const [targetRestId, setTargetRestId] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');

  // --- Fetch Data on Load ---
  const fetchAdminData = async () => {
    try {
      // Fetch both Orders and Restaurants simultaneously
      const [ordersRes, restRes] = await Promise.all([
        fetch('http://localhost:3000/api/orders', { headers: { 'user-id': currentUserId || '1' } }),
        fetch('http://localhost:3000/api/restaurants')
      ]);

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setPendingOrders(ordersData.filter(o => o.status !== 'delivered'));
      }

      if (restRes.ok) {
        const restData = await restRes.json();
        setRestaurants(restData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [currentUserId]);

  // --- Actions ---

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    
    // Convert strings to numbers for the backend
    const payload = {
      ...restForm,
      averageRating: Number(restForm.averageRating) || 0,
      reviews: Number(restForm.reviews) || 0
    };

    const res = await fetch('http://localhost:3000/api/restaurants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert(`Restaurant "${restForm.name}" created!`);
      // Reset form
      setRestForm({ name: '', address: '', averageRating: '', reviews: '', isKosher: false });
      // Refresh restaurant list so the new one appears in the dropdown!
      fetchAdminData(); 
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!targetRestId) {
      alert("Please select a restaurant first.");
      return;
    }

    const res = await fetch(`http://localhost:3000/api/restaurants/${targetRestId}/products`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId || '1' 
      },
      body: JSON.stringify({ name: productName, price: Number(productPrice), description: productDesc })
    });

    if (res.ok) {
      alert(`Product "${productName}" added!`);
      setProductName(''); setProductPrice(''); setProductDesc('');
      // Keep targetRestId selected in case they want to add multiple items to the same place
    }
  };

  const handleMarkDelivered = async (orderId) => {
    const res = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId || '1'
      },
      body: JSON.stringify({ status: 'delivered' })
    });
    if (res.ok) {
      fetchAdminData(); 
    }
  };

  // --- UI Render ---
  const themeClass = isDarkMode ? 'bg-dark text-white border-secondary' : 'bg-white text-dark';
  const inputClass = `form-control mb-2 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`;

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4 text-danger">⚙️ Secret Admin Dashboard</h2>
      
      <div className="row">
        {/* Left Column: Data Entry */}
        <div className="col-md-6 mb-4">
          
          {/* 1. CREATE RESTAURANT */}
          <div className={`card shadow-sm mb-4 ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">1. Create a Restaurant</h5>
              <form onSubmit={handleCreateRestaurant} className="mt-3">
                <input type="text" className={inputClass} placeholder="Restaurant Name (e.g., Japanika)" 
                  value={restForm.name} onChange={e => setRestForm({...restForm, name: e.target.value})} required />
                
                <input type="text" className={inputClass} placeholder="Address" 
                  value={restForm.address} onChange={e => setRestForm({...restForm, address: e.target.value})} />
                
                <div className="row">
                  <div className="col-6">
                    <input type="number" step="0.1" max="5" className={inputClass} placeholder="Rating (0-5)" 
                      value={restForm.averageRating} onChange={e => setRestForm({...restForm, averageRating: e.target.value})} />
                  </div>
                  <div className="col-6">
                    <input type="number" className={inputClass} placeholder="Total Reviews" 
                      value={restForm.reviews} onChange={e => setRestForm({...restForm, reviews: e.target.value})} />
                  </div>
                </div>

                <div className="form-check mb-3 mt-1">
                  <input className="form-check-input" type="checkbox" id="kosherCheck" 
                    checked={restForm.isKosher} onChange={e => setRestForm({...restForm, isKosher: e.target.checked})} />
                  <label className="form-check-label" htmlFor="kosherCheck">Is Kosher?</label>
                </div>

                <button type="submit" className="btn btn-primary w-100">Create Restaurant</button>
              </form>
            </div>
          </div>

          {/* 2. ADD MENU ITEM */}
          <div className={`card shadow-sm ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">2. Add Menu Item</h5>
              <form onSubmit={handleCreateProduct} className="mt-3">
                
                {/* --- THE NEW DROPDOWN --- */}
                <select className={`form-select mb-2 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`} 
                  value={targetRestId} onChange={e => setTargetRestId(e.target.value)} required>
                  <option value="" disabled>Select a Restaurant...</option>
                  {restaurants.map(rest => (
                    <option key={rest.id} value={rest.id}>{rest.name}</option>
                  ))}
                </select>

                <input type="text" className={inputClass} placeholder="Product Name (e.g., Spicy Tuna)" 
                  value={productName} onChange={e => setProductName(e.target.value)} required />
                <input type="number" className={inputClass} placeholder="Price (₪)" 
                  value={productPrice} onChange={e => setProductPrice(e.target.value)} required />
                <input type="text" className={inputClass} placeholder="Description" 
                  value={productDesc} onChange={e => setProductDesc(e.target.value)} required />
                
                <button type="submit" className="btn btn-success w-100">Add Item to Menu</button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column: Live Order Management */}
        <div className="col-md-6">
          <div className={`card shadow-sm ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">3. Live Kitchen Queue</h5>
              {pendingOrders.length === 0 ? (
                <p className="text-muted mt-3">No pending orders right now. Go grab a coffee! ☕</p>
              ) : (
                <ul className="list-group mt-3">
                  {pendingOrders.map(order => (
                    <li key={order.id} className={`list-group-item d-flex justify-content-between align-items-center ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
                      <div>
                        <strong>Order #{order.id}</strong> (User: {order.userId})<br/>
                        <small>Total: ₪{Number(order.total).toFixed(2)}</small>
                      </div>
                      <button onClick={() => handleMarkDelivered(order.id)} className="btn btn-sm btn-warning fw-bold text-dark">
                        Mark Delivered ✓
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;