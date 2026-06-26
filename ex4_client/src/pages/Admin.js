import React, { useState, useEffect } from 'react';
import { useAdmin } from '../hooks/useAdmin';
function Admin({ isDarkMode }) {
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

  // Data States
  const [pendingOrders, setPendingOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const[users, setUsers] = useState([]);
  // Form 1 States - Create Restaurant
  const [restForm, setRestForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    averageRating: '',
    reviews: '',
    isKosher: false
  });

  // Form 2 States - Create Menu Item
  const [targetRestId, setTargetRestId] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');

  // Form 3 States - Edit Product
  const [editRestId, setEditRestId] = useState('');
  const [editingProductId, setEditingProductId] = useState(null);
  const [editProductForm, setEditProductForm] = useState({
    name: '',
    price: '',
    description: ''
  });

  // Form 4 States - Edit Restaurant Profile
  const [editRestDetailsId, setEditRestDetailsId] = useState('');
  const [editRestDetailsForm, setEditRestDetailsForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    averageRating: '',
    reviews: '',
    isKosher: false
  });

  // Fetch Data on Load
const fetchAdminData = async () => {
  try {

    const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'user-id': currentUserId ? String(currentUserId) : ''
        };
    const [ordersRes, restRes, usersRes] = await Promise.all([
        fetch('http://localhost:3000/api/orders', { headers: authHeaders }),
        fetch('http://localhost:3000/api/restaurants', { headers: authHeaders }),
        fetch('http://localhost:3000/api/users', { headers: authHeaders }) // Fetch the dictionary
      ]);

    if (ordersRes.ok) {
      const ordersData = await ordersRes.json();
      setPendingOrders(ordersData.filter(o => o.status !== 'delivered'));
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

  // Create Restaurant
  const handleCreateRestaurant = async (e) => {
    e.preventDefault();

    const payload = {
      ...restForm,
      latitude: Number(restForm.latitude),
      longitude: Number(restForm.longitude),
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

      setRestForm({
        name: '',
        address: '',
        latitude: '',
        longitude: '',
        averageRating: '',
        reviews: '',
        isKosher: false
      });

      fetchAdminData();
    } else {
      alert("Failed to create restaurant.");
    }
  };

  // Create Product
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
      body: JSON.stringify({
        name: productName,
        price: Number(productPrice),
        description: productDesc
      })
    });

    if (res.ok) {
      alert(`Product "${productName}" added!`);
      setProductName('');
      setProductPrice('');
      setProductDesc('');
      fetchAdminData();
    } else {
      alert("Failed to add product.");
    }
  };

  // Update Product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    if (!editRestId || !editingProductId) {
      return;
    }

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
      setEditingProductId(null);
      fetchAdminData();
    } else {
      alert("Failed to update product.");
    }
  };

  // Select Restaurant To Edit
  const handleSelectRestToEdit = (e) => {
    const selectedId = e.target.value;
    setEditRestDetailsId(selectedId);

    const targetRest = restaurants.find(r => String(r._id) === String(selectedId));

    if (targetRest) {
      setEditRestDetailsForm({
        name: targetRest.name || '',
        address: targetRest.address || '',
        latitude: targetRest.latitude || '',
        longitude: targetRest.longitude || '',
        averageRating: targetRest.averageRating || '',
        reviews: targetRest.reviews || '',
        isKosher: targetRest.isKosher || false
      });
    }
  };

  // Update Restaurant
  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();

    if (!editRestDetailsId) {
      return;
    }

    const res = await fetch(`http://localhost:3000/api/restaurants/${editRestDetailsId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...editRestDetailsForm,
        latitude: Number(editRestDetailsForm.latitude),
        longitude: Number(editRestDetailsForm.longitude),
        averageRating: Number(editRestDetailsForm.averageRating) || 0,
        reviews: Number(editRestDetailsForm.reviews) || 0
      })
    });

    if (res.ok) {
      alert("Restaurant details updated!");
      fetchAdminData();
      setEditRestDetailsId('');
    } else {
      alert("Failed to update restaurant.");
    }
  };

  // Mark Order Delivered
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

  // Delete Restaurant
  const handleDeleteRestaurant = async (restId) => {
    const confirmDelete = window.confirm("🚨 Are you sure you want to delete this entire restaurant? This cannot be undone.");

    if (!confirmDelete) {
      return;
    }

    const res = await fetch(`http://localhost:3000/api/restaurants/${restId}`, {
      method: 'DELETE',
      headers: {
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      alert("Restaurant deleted successfully!");
      fetchAdminData();

      if (editRestDetailsId === String(restId)) {
        setEditRestDetailsId('');
      }

      if (editRestId === String(restId)) {
        setEditRestId('');
      }
    } else {
      alert("Failed to delete restaurant.");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (restId, productId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this menu item?");

    if (!confirmDelete) {
      return;
    }

    const res = await fetch(`http://localhost:3000/api/restaurants/${restId}/products/${productId}`, {
      method: 'DELETE',
      headers: {
        'user-id': currentUserId,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      fetchAdminData();
    } else {
      alert("Failed to delete product.");
    }
  };

  const themeClass = isDarkMode ? 'bg-dark text-white border-secondary' : 'bg-white text-dark';
  const inputClass = `form-control mb-2 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`;

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4 text-danger">⚙️ Secret Admin Dashboard</h2>

      <div className="row">
        {/* Left Column */}
        <div className="col-md-6 mb-4">

          {/* 1. CREATE RESTAURANT */}
          <div className={`card shadow-sm mb-4 ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">1. Create a Restaurant</h5>

              <form onSubmit={handleCreateRestaurant} className="mt-3">
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Restaurant Name (e.g., Japanika)"
                  value={restForm.name}
                  onChange={e => setRestForm({ ...restForm, name: e.target.value })}
                  required
                />

                <input
                  type="text"
                  className={inputClass}
                  placeholder="Address"
                  value={restForm.address}
                  onChange={e => setRestForm({ ...restForm, address: e.target.value })}
                  required
                />

                <div className="row">
                  <div className="col-6">
                    <input
                      type="number"
                      step="any"
                      className={inputClass}
                      placeholder="Latitude"
                      value={restForm.latitude}
                      onChange={e => setRestForm({ ...restForm, latitude: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-6">
                    <input
                      type="number"
                      step="any"
                      className={inputClass}
                      placeholder="Longitude"
                      value={restForm.longitude}
                      onChange={e => setRestForm({ ...restForm, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-6">
                    <input
                      type="number"
                      step="0.1"
                      max="5"
                      className={inputClass}
                      placeholder="Rating (0-5)"
                      value={restForm.averageRating}
                      onChange={e => setRestForm({ ...restForm, averageRating: e.target.value })}
                    />
                  </div>

                  <div className="col-6">
                    <input
                      type="number"
                      className={inputClass}
                      placeholder="Total Reviews"
                      value={restForm.reviews}
                      onChange={e => setRestForm({ ...restForm, reviews: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-check mb-3 mt-1">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="kosherCheck"
                    checked={restForm.isKosher}
                    onChange={e => setRestForm({ ...restForm, isKosher: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="kosherCheck">
                    Is Kosher?
                  </label>
                </div>

                <button type="submit" className="btn btn-primary w-100">
                  Create Restaurant
                </button>
              </form>
            </div>
          </div>

          {/* 1b. EDIT RESTAURANT DETAILS */}
          <div className={`card shadow-sm mb-4 ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">Edit Restaurant Profile</h5>

              <select
                className={`form-select mb-3 mt-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}
                value={editRestDetailsId}
                onChange={handleSelectRestToEdit}
              >
                <option value="" disabled>Select a Restaurant to Edit...</option>
                {restaurants.map(rest => (
                  <option key={rest._id} value={rest._id}>
                    {rest.name}
                  </option>
                ))}
              </select>

              {editRestDetailsId && (
                <form
                  onSubmit={handleUpdateRestaurant}
                  className={`p-3 border rounded shadow-sm ${isDarkMode ? 'bg-dark border-secondary' : 'bg-light text-dark'}`}
                >
                  <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={editRestDetailsForm.name}
                    onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, name: e.target.value })}
                    required
                  />

                  <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                    Address
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={editRestDetailsForm.address}
                    onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, address: e.target.value })}
                    required
                  />

                  <div className="row">
                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        className={inputClass}
                        value={editRestDetailsForm.latitude}
                        onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, latitude: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        className={inputClass}
                        value={editRestDetailsForm.longitude}
                        onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, longitude: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                        Rating
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        max="5"
                        className={inputClass}
                        value={editRestDetailsForm.averageRating}
                        onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, averageRating: e.target.value })}
                      />
                    </div>

                    <div className="col-6">
                      <label className={`fw-bold small mb-1 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                        Reviews
                      </label>
                      <input
                        type="number"
                        className={inputClass}
                        value={editRestDetailsForm.reviews}
                        onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, reviews: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-check mb-3 mt-1">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="editKosherCheck"
                      checked={editRestDetailsForm.isKosher}
                      onChange={e => setEditRestDetailsForm({ ...editRestDetailsForm, isKosher: e.target.checked })}
                    />
                    <label className="form-check-label" htmlFor="editKosherCheck">
                      Is Kosher?
                    </label>
                  </div>

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary w-50 fw-bold">
                      Save Changes
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary w-50"
                      onClick={() => setEditRestDetailsId('')}
                    >
                      Cancel
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger w-100 mt-3 py-2 fw-bold shadow-sm"
                    onClick={() => handleDeleteRestaurant(editRestDetailsId)}
                  >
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
                <select
                  className={`form-select mb-2 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}
                  value={targetRestId}
                  onChange={e => setTargetRestId(e.target.value)}
                  required
                >
                  <option value="" disabled>Select a Restaurant...</option>
                  {restaurants.map(rest => (
                    <option key={rest._id} value={rest._id}>
                      {rest.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  className={inputClass}
                  placeholder="Product Name (e.g., Spicy Tuna)"
                  value={productName}
                  onChange={e => setProductName(e.target.value)}
                  required
                />

                <input
                  type="number"
                  className={inputClass}
                  placeholder="Price (₪)"
                  value={productPrice}
                  onChange={e => setProductPrice(e.target.value)}
                  required
                />

                <input
                  type="text"
                  className={inputClass}
                  placeholder="Description"
                  value={productDesc}
                  onChange={e => setProductDesc(e.target.value)}
                  required
                />

                <button type="submit" className="btn btn-success w-100">
                  Add Item to Menu
                </button>
              </form>
            </div>
          </div>

          {/* 3. MANAGE EXISTING MENU */}
          <div className={`card shadow-sm ${themeClass}`}>
            <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">3. Manage Existing Menu</h5>

              <select
                className={`form-select mb-3 mt-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}
                value={editRestId}
                onChange={e => {
                  setEditRestId(e.target.value);
                  setEditingProductId(null);
                }}
              >
                <option value="" disabled>Select a Restaurant to Edit...</option>
                {restaurants.map(rest => (
                  <option key={rest._id} value={rest._id}>
                    {rest.name}
                  </option>
                ))}
              </select>

              {editRestId && (
                <ul className="list-group list-group-flush">
                  {restaurants.find(r => String(r._id) === String(editRestId))?.products?.map(product => (
                    <li
                      key={product._id}
                      className={`list-group-item px-3 ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}
                    >
                      {editingProductId === product._id ? (
                        <form
                          onSubmit={handleUpdateProduct}
                          className={`p-2 border rounded shadow-sm ${isDarkMode ? 'bg-dark border-secondary' : 'bg-light text-dark'}`}
                        >
                          <input
                            type="text"
                            className={inputClass}
                            value={editProductForm.name}
                            onChange={e => setEditProductForm({ ...editProductForm, name: e.target.value })}
                            required
                          />

                          <input
                            type="number"
                            className={inputClass}
                            value={editProductForm.price}
                            onChange={e => setEditProductForm({ ...editProductForm, price: e.target.value })}
                            required
                          />

                          <input
                            type="text"
                            className={inputClass}
                            value={editProductForm.description}
                            onChange={e => setEditProductForm({ ...editProductForm, description: e.target.value })}
                            required
                          />

                          <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-sm btn-success w-50 fw-bold">
                              Save
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-secondary w-50"
                              onClick={() => setEditingProductId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{product.name}</strong> -{' '}
                            <span className="fw-bold" style={{ color: isDarkMode ? '#2ecc71' : '#198754' }}>
                              ₪{product.price}
                            </span>
                            <br />
                            <small className={isDarkMode ? 'text-light' : 'text-muted'}>
                              {product.description}
                            </small>
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              className={`btn btn-sm ${isDarkMode ? 'btn-danger' : 'btn-outline-danger'}`}
                              onClick={() => handleDeleteProduct(editRestId, product._id)}
                            >
                              ✖
                            </button>

                            <button
                              className={`btn btn-sm ${isDarkMode ? 'btn-primary' : 'btn-outline-primary'}`}
                              onClick={() => {
                                setEditingProductId(product._id);
                                setEditProductForm({
                                  name: product.name,
                                  price: product.price,
                                  description: product.description
                                });
                              }}
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}

                  {(
                    !restaurants.find(r => String(r._id) === String(editRestId))?.products ||
                    restaurants.find(r => String(r._id) === String(editRestId)).products.length === 0
                  ) && (
                    <div className="text-muted text-center py-2">
                      No items in this menu yet.
                    </div>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
       {/* Right Column */}
        <div className="col-md-6">
              <div className={`card shadow-sm ${themeClass} sticky-top`} style={{ top: '100px', zIndex: 1 }}>
              <div className="card-body">
              <h5 className="fw-bold border-bottom pb-2">4. Live Kitchen Queue</h5>

              {pendingOrders.length === 0 ? (
                <p className={`mt-3 text-center ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                  No pending orders right now. Go grab a coffee! ☕
                </p>
              ) : (
                <ul className="list-group mt-3">
                  {pendingOrders.map(order => {
                    
                    // --- THE TRANSLATORS ---
                    // const restaurant = restaurants.find(r => String(r._id) === String(order.restaurantId));
                    // const restName = restaurant ? restaurant.name : "Unknown Restaurant";
                    
                    // const user = users.find(u => String(u._id) === String(order.userId));
                    // const userName = user && user.name ? user.name : `User #${order.userId}`;
                    // --- THE TRANSLATORS ---
                    const restaurant = restaurants.find(r => String(r.id || r._id) === String(order.restaurantId));
                    const restName = restaurant ? restaurant.name : "Unknown Restaurant";
                    
                    // 1. Safety check: Ensure 'users' is actually an array (fixes nested object issues)
                    const userList = Array.isArray(users) ? users : (users.data || users.users || []);
                    
                    // 2. Check for both 'id' and '_id'
                    const user = userList.find(u => String(u.id || u._id) === String(order.userId));
                    
                    // 3. Fallback to username if 'name' doesn't exist
                    const userName = user && (user.name || user.username) 
                      ? (user.name || user.username) 
                      : `User #${order.userId}`;

                    // 🕵️‍♂️ THE TRAP: If it STILL fails, this will tell us exactly why in the F12 Console
                    if (!user) {
                      console.log(`Failed to translate User #${order.userId}. Here is the dictionary we searched:`, userList);
                    }
                    const itemNames = order.items && order.items.length > 0 
                      ? order.items.map(item => {
                          if (typeof item === 'object' && item.name) return item.name;
                          const product = restaurant?.products?.find(p => String(p._id) === String(item));
                          return product ? product.name : `Item #${item}`;
                        }).join(', ')
                      : 'Custom Order';

                    return (
                      <li key={order._id} className={`list-group-item d-flex justify-content-between align-items-center ${isDarkMode ? 'bg-secondary text-white border-dark' : ''}`}>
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
                        <button onClick={() => handleMarkDelivered(order._id)} className="btn btn-sm btn-warning fw-bold text-dark shadow-sm h-100">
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