import React, { useState, useEffect } from 'react';

function Orders({ isDarkMode }) {
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]); // <-- New state to hold restaurant dictionary
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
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

      try {
        // 1. Fetch Orders
        const ordersRes = await fetch('http://localhost:3000/api/orders', {
          headers: { 
            'user-id': currentUserId || '',
            'Authorization': `Bearer ${token}`
          }
        });
        
        // 2. Fetch Restaurants (so we can translate IDs to Names)
        const restRes = await fetch('http://localhost:3000/api/restaurants');

        if (ordersRes.ok && restRes.ok) {
          const ordersData = await ordersRes.json();
          const restData = await restRes.json();
          
          // REVERSE the array so the newest orders show up first
          setOrders([...ordersData].reverse()); 
          setRestaurants(restData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="container mt-5 mb-5"><h2>Loading past orders...</h2></div>;
  }

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4">Your Past Orders</h2>
      
      <div className="row row-cols-1 g-4 w-75 mx-auto">
        {orders.length === 0 ? (
          <p className="text-center">No past orders found.</p>
        ) : (
          orders.map(order => {
            
            // --- THE LOOKUP TRANSLATOR ---
            // 1. Find the restaurant that matches the ID
            const restaurant = restaurants.find(r => String(r._id) === String(order.restaurantId));
            const restaurantName = restaurant ? restaurant.name : 'Unknown Restaurant';

            // 2. Find the food names based on the item IDs
            // 2. Find the food names based on the items array
            const itemNames = order.items && order.items.length > 0 
              ? order.items.map(item => {
                  // NEW ERA: If it's an object (Snapshot), it already has the name frozen in time!
                  if (typeof item === 'object' && item.name) {
                    return item.name;
                  }
                  
                  // LEGACY ERA: If it's just an ID number, try to look it up in the live menu
                  const product = restaurant?.products?.find(p => String(p._id) === String(item));
                  return product ? product.name : `Item #${item}`;
                }).join(', ')
              : 'Custom Order';

            return (
            <div className="col" key={order._id}>
              <div className={`card shadow-sm border-0 ${isDarkMode ? 'bg-dark text-white border border-secondary' : 'bg-white text-dark border-0'}`}>
              <div className="card-body p-4">
                  
                  {/* Header Row:  displays Restaurant Name */}
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="fw-bold mb-0">{restaurantName}</h5>
                    <span className={`badge ${order.status === 'delivered' ? 'bg-success' : 'bg-warning text-dark'} rounded-pill px-3 py-2`}>
                      {order.status ? order.status.toUpperCase() : 'PENDING'}
                    </span>
                  </div>
                  
                  {/* Date & Food Items */}
                  <div className={`small mb-3 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                    <div>Placed on: {new Date(order.createdAt || Date.now()).toLocaleDateString()}</div>
                    {/* Swapped text-body for a dynamic class so it pops in both modes! */}
                    <div className={`mt-1 fs-6 fw-medium ${isDarkMode ? 'text-white' : 'text-dark'}`}>{itemNames}</div> 
                  </div>
                  
                  {/* Order ID */}
                  {/* <div className="mb-4 text-muted small">
                    <span className="fw-semibold me-2">Order ID:</span>
                    #{order._id}
                  </div> */}
                  
                  {/* Footer Row: Total Price */}
                  <div className={`d-flex justify-content-between align-items-center border-top pt-3 ${isDarkMode ? 'border-secondary' : ''}`}>
                    <span className="fw-bold">Total</span>
                    <span className="fw-bold text-primary fs-5">₪{Number(order.total).toFixed(2)}</span>
                </div>
                </div>
              </div>
            </div>
            )
          })
        )}
      </div>
    </div>
  );
}

export default Orders;