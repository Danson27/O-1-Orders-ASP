import React, { useState, useEffect } from 'react';

function Admin({ isDarkMode }) {
  const token = localStorage.getItem('token');
  let currentUserId = null;
  
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload.userId || payload.id || payload._id;

      console.log("Token cracked! User ID is:", currentUserId);
      console.log("FULL TOKEN PAYLOAD:", payload);
    } catch (e) {
      console.error("Failed to decode token", e);
    }
  }
  
  // --- Data States ---
  const [pendingOrders, setPendingOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);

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

  // ---: Form 3 States (Edit Product) ---
  const [editRestId, setEditRestId] = useState('');
  const [editingProductId, setEditingProductId] = useState(null);
  const [editProductForm, setEditProductForm] = useState({ name: '', price: '', description: '' });


// form 4 states (edit rest profile)
const [editRestDetailsId, setEditRestDetailsId] = useState('');
const [editRestDetailsForm, setEditRestDetailsForm] = useState({
  name:'', address: '', averageRating: '', reviews: '', isKosher: false
});




 // --- Fetch Data on Load ---
 const fetchAdminData = async () => {
    
    // 1. The Bulletproof Headers
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 2. Force the user-id to be a strict string so fetch doesn't drop it!
    if (currentUserId) {
      authHeaders['user-id'] = String(currentUserId); 
    }

    // 🕵️‍♂️ TRAP 2: Verify the headers before they leave the browser
    console.log("SENDING THESE HEADERS TO BACKEND:", authHeaders);

    try {
      const [ordersRes, restRes, usersRes] = await Promise.all([
        fetch('http://localhost:3000/api/orders', { headers: authHeaders }),
        fetch('http://localhost:3000/api/restaurants', { headers: authHeaders }),
        fetch('http://localhost:3000/api/users', { headers: authHeaders }) 
      ]);

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        const filteredOrders = ordersData.filter(o => o.status !== 'delivered');      
        setPendingOrders(filteredOrders);
      } else {
        console.error("Orders request rejected. Status:", ordersRes.status);
      }

      if (restRes.ok) {
        const restData = await restRes.json();
        setRestaurants(restData);
      }

      if (usersRes.ok) {
        const userData = await usersRes.json();
        setUsers(userData);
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
    const payload = {
      ...restForm,
      averageRating: Number(restForm.averageRating) || 0,
      reviews: Number(restForm.reviews) || 0
    };

    const res = await fetch('http://localhost:3000/api/restaurants', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert(`Restaurant "${restForm.name}" created!`);
      setRestForm({ name: '', address: '', averageRating: '', reviews: '', isKosher: false });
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
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name: productName, price: Number(productPrice), description: productDesc })
    });

    if (res.ok) {
      alert(`Product "${productName}" added!`);
      setProductName(''); setProductPrice(''); setProductDesc('');
      fetchAdminData();
    }
  };

  // --- Update Product Action ---
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editRestId || !editingProductId) return;

    const res = await fetch(`http://localhost:3000/api/restaurants/${editRestId}/products/${editingProductId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: editProductForm.name,
        price: Number(editProductForm.price),
        description: editProductForm.description
      })
    });

    if (res.ok) {
      alert("Product updated successfully!");
      setEditingProductId(null); // Close the inline edit form
      fetchAdminData(); // Refresh the data to show new prices instantly
    } else {
      alert("Failed to update product.");
    }
  };

  const handleSelectRestToEdit = (e) => {
    const selectedId = e.target.value;
    setEditRestDetailsId(selectedId);

    // Find the exact restaurant in our state and pre-fill the form so we don't have to retype everything!
    const targetRest = restaurants.find(r => String(r.id) === String(selectedId));
    if (targetRest) {
      setEditRestDetailsForm({
        name: targetRest.name || '',
        address: targetRest.address || '',
        averageRating: targetRest.averageRating || '',
        reviews: targetRest.reviews || '',
        isKosher: targetRest.isKosher || false
      });
    }
  };

  // --- NEW: Submit Restaurant Updates ---
  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    if (!editRestDetailsId) return;

    //  we are targeting the base restaurant ID endpoint, exactly how the backend expects it
    const res = await fetch(`http://localhost:3000/api/restaurants/${editRestDetailsId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...editRestDetailsForm,
        averageRating: Number(editRestDetailsForm.averageRating) || 0,
        reviews: Number(editRestDetailsForm.reviews) || 0
      })
    });

    // the backend returns 204 No Content, so res.ok is perfectly sufficient
    if (res.ok) {
      alert("Restaurant details updated!");
      fetchAdminData(); // Refresh the page to show the new data everywhere
      setEditRestDetailsId(''); // Close the form
    } else {
      alert("Failed to update restaurant.");
    }
  };

  const handleMarkDelivered = async (orderId) => {
    const res = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: 'delivered' })
    });
    if (res.ok) {
      fetchAdminData(); 
    }
  };
  // --- DELETE ACTIONS ---
  const handleDeleteRestaurant = async (restId) => {
    // Built-in browser confirmation popup!
    const confirmDelete = window.confirm("🚨 Are you sure you want to delete this entire restaurant? This cannot be undone.");
    if (!confirmDelete) return;

    const res = await fetch(`http://localhost:3000/api/restaurants/${restId}`, {
      method: 'DELETE',
      headers: { 
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      alert("Restaurant deleted successfully!");
      fetchAdminData(); // Refresh the page data
      
      // If we just deleted the restaurant we were currently editing, clear the form!
      if (editRestDetailsId === String(restId)) setEditRestDetailsId('');
      if (editRestId === String(restId)) setEditRestId('');
    } else {
      alert("Failed to delete restaurant.");
    }
  };

  const handleDeleteProduct = async (restId, productId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this menu item?");
    if (!confirmDelete) return;

    const res = await fetch(`http://localhost:3000/api/restaurants/${restId}/products/${productId}`, {
      method: 'DELETE',
      headers: { 
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      fetchAdminData(); // Refresh the menu list instantly
    } else {
      alert("Failed to delete product.");
    }
  };

  // --- UI Render ---
  const themeClass = isDarkMode ? 'bg-dark text-white border-secondary' : 'bg-white text-dark';
  const inputClass = `form-control mb-2 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`;

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4 text-danger">⚙️ Secret Admin Dashboard</h2>
      
      <div className="row">
        {/* Left Column: Data Entry & Management */}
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
          {/* 1b. EDIT RESTAURANT DETAILS */}
          <div className={`card shadow-sm mb-4 ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">Edit Restaurant Profile</h5>
              
              {/* Dropdown to select which restaurant to edit */}
              <select className={`form-select mb-3 mt-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`} 
                value={editRestDetailsId} onChange={handleSelectRestToEdit}>
                <option value="" disabled>Select a Restaurant to Edit...</option>
                {restaurants.map(rest => (
                  <option key={rest.id} value={rest.id}>{rest.name}</option>
                ))}
              </select>

              {/* The Edit Form (Only visible if a restaurant is selected from the dropdown) */}
              {editRestDetailsId && (
                <form onSubmit={handleUpdateRestaurant} className={`p-3 border rounded shadow-sm ${isDarkMode ? 'bg-dark border-secondary' : 'bg-light text-dark'}`}>
                  <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Restaurant Name</label>
                  <input type="text" className={inputClass} 
                    value={editRestDetailsForm.name} onChange={e => setEditRestDetailsForm({...editRestDetailsForm, name: e.target.value})} required />
                  
                  <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Address</label>
                  <input type="text" className={inputClass} 
                    value={editRestDetailsForm.address} onChange={e => setEditRestDetailsForm({...editRestDetailsForm, address: e.target.value})} />
                  
                  <div className="row">
                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Rating</label>
                      <input type="number" step="0.1" max="5" className={inputClass} 
                        value={editRestDetailsForm.averageRating} onChange={e => setEditRestDetailsForm({...editRestDetailsForm, averageRating: e.target.value})} />
                    </div>
                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>Reviews</label>
                      <input type="number" className={inputClass} 
                        value={editRestDetailsForm.reviews} onChange={e => setEditRestDetailsForm({...editRestDetailsForm, reviews: e.target.value})} />
                    </div>
                  </div>

                  <div className="form-check mb-3 mt-1">
                    <input className="form-check-input" type="checkbox" id="editKosherCheck" 
                      checked={editRestDetailsForm.isKosher} onChange={e => setEditRestDetailsForm({...editRestDetailsForm, isKosher: e.target.checked})} />
                    <label className="form-check-label" htmlFor="editKosherCheck">Is Kosher?</label>
                  </div>

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary w-50 fw-bold">Save Changes</button>
                    <button type="button" className="btn btn-secondary w-50" onClick={() => setEditRestDetailsId('')}>Cancel</button>
                  </div>
                  <button type="button" className="btn btn-danger w-100 mt-3 py-2 fw-bold shadow-sm" onClick={() => handleDeleteRestaurant(editRestDetailsId)}>
                    🚨 Delete Restaurant
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 2. ADD MENU ITEM */}
          <div className={`card shadow-sm mb-4 ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">2. Add Menu Item</h5>
              <form onSubmit={handleCreateProduct} className="mt-3">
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

          {/* MANAGE EXISTING MENU */}
          <div className={`card shadow-sm ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">3. Manage Existing Menu</h5>
              
              <select className={`form-select mb-3 mt-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`} 
                value={editRestId} onChange={e => { setEditRestId(e.target.value); setEditingProductId(null); }}>
                <option value="" disabled>Select a Restaurant to Edit...</option>
                {restaurants.map(rest => (
                  <option key={rest.id} value={rest.id}>{rest.name}</option>
                ))}
              </select>

              {editRestId && (
                <ul className="list-group list-group-flush">
                  {/* Note: Change .menu to .products if your backend uses a different array name! */}
                  {restaurants.find(r => String(r.id) === String(editRestId))?.products?.map(product => (
                    <li key={product.id} className={`list-group-item px-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
                      
                      {editingProductId === product.id ? (
                        <form onSubmit={handleUpdateProduct} className={`p-2 border rounded shadow-sm ${isDarkMode ? 'bg-dark border-secondary' : 'bg-light text-dark'}`}>
                          <input type="text" className={inputClass} value={editProductForm.name} 
                            onChange={e => setEditProductForm({...editProductForm, name: e.target.value})} required />
                          <input type="number" className={inputClass} value={editProductForm.price} 
                            onChange={e => setEditProductForm({...editProductForm, price: e.target.value})} required />
                          <input type="text" className={inputClass} value={editProductForm.description} 
                            onChange={e => setEditProductForm({...editProductForm, description: e.target.value})} required />
                          
                          <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-sm btn-success w-50 fw-bold">Save</button>
                            <button type="button" className="btn btn-sm btn-secondary w-50" onClick={() => setEditingProductId(null)}>Cancel</button>
                          </div>
                        </form>
                      ) : (
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{product.name}</strong> - <span className="fw-bold" style={{ color: isDarkMode ? '#2ecc71' : '#198754' }}>₪{product.price}</span><br/>
                            {/* 1. Fixed the disappearing description text */}
                            <small className={isDarkMode ? 'text-light' : 'text-muted'}>{product.description}</small>
                          </div>
                          
                          {/* Grouped the buttons so they stay neatly together on the right */}
                          <div className="d-flex gap-2">
                            {/* 2. Swapped to solid buttons in dark mode for maximum contrast */}
                            <button 
                              className={`btn btn-sm ${isDarkMode ? 'btn-danger' : 'btn-outline-danger'}`} 
                              onClick={() => handleDeleteProduct(editRestId, product.id)}
                            >
                              ✖
                            </button>

                            <button 
                              className={`btn btn-sm ${isDarkMode ? 'btn-primary' : 'btn-outline-primary'}`}
                              onClick={() => {
                                setEditingProductId(product.id);
                                setEditProductForm({ name: product.name, price: product.price, description: product.description });
                              }}
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                  {/* Fallback if restaurant has no items yet */}
                  {(!restaurants.find(r => String(r.id) === String(editRestId))?.products || restaurants.find(r => String(r.id) === String(editRestId)).products.length === 0) && (
                    <div className="text-muted text-center py-2">No items in this menu yet.</div>
                  )}
                </ul>
              )}
            </div>
          </div>

        </div>

       {/* Right Column: Live Order Management */}
        <div className="col-md-6">
          <div className={`card shadow-sm ${themeClass} sticky-top`} style={{ top: '100px', zIndex: 1 }}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">4. Live Kitchen Queue</h5>
              {pendingOrders.length === 0 ? (
                <p className="text-muted mt-3 text-center">No pending orders right now. Go grab a coffee! ☕</p>
              ) : (
                <ul className="list-group mt-3">
                  {pendingOrders.map(order => {
                    
                    // --- THE TRANSLATORS ---
                    // 1. Get Restaurant Name
                    const restaurant = restaurants.find(r => String(r.id) === String(order.restaurantId));
                    const restName = restaurant ? restaurant.name : "Unknown Restaurant";
                    
                    // 2. Get User Name
                    const user = users.find(u => String(u.id) === String(order.userId));
                    const userName = user && user.name ? user.name : `User #${order.userId}`;

                    // 3. Get Food Items
                    const itemNames = order.items && order.items.length > 0 
                      ? order.items.map(item => {
                          if (typeof item === 'object' && item.name) return item.name;
                          const product = restaurant?.products?.find(p => String(p.id) === String(item));
                          return product ? product.name : `Item #${item}`;
                        }).join(', ')
                      : 'Custom Order';

                    return (
                      <li key={order.id} className={`list-group-item d-flex justify-content-between align-items-center ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
                        <div>
                          <h6 className="fw-bold mb-1">{restName}</h6>
                          <div className="small mb-1">
                            <span className="fw-semibold">For:</span> {userName}
                          </div>
                          <div className="small text-muted mb-2">
                            <span className="fw-semibold">Items:</span> {itemNames}
                          </div>
                          <small className="fw-bold text-success">Total: ₪{Number(order.total).toFixed(2)}</small>
                        </div>
                        <button onClick={() => handleMarkDelivered(order.id)} className="btn btn-sm btn-warning fw-bold text-dark shadow-sm h-100">
                          Mark Delivered ✓
                        </button>
                      </li>
                    );
                  })}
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