import React, { useState, useEffect } from 'react';

function Orders({ isDarkMode }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const currentUserId = localStorage.getItem('currentUserId');
      try {
        const response = await fetch('http://localhost:3000/api/orders', {
          headers: {
            'Authorization': currentUserId ? `Bearer ${currentUserId}` : ''
          }
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <div className="container mt-5 mb-5"><h2>Loading past orders...</h2></div>;
  }

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4">Your Past Orders</h2>
      
      {/* 1-column grid for a clean, vertical list of orders */}
      <div className="row row-cols-1 g-4 w-75 mx-auto">
        {orders.length === 0 ? (
          <p className="text-center">No past orders found.</p>
        ) : (
          orders.map(order => (
          <div className="col" key={order.id}>
            <div className={`card shadow-sm border-0 ${isDarkMode ? 'bg-dark text-white border border-secondary' : 'bg-white text-dark border-0'}`}>
              <div className="card-body p-4">
                
                {/* Header Row: Order ID and Status Badge */}
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h5 className="fw-bold mb-0">Order #{order.id}</h5>
                  <span className={`badge ${order.status === 'delivered' ? 'bg-success' : 'bg-warning text-dark'} rounded-pill px-3 py-2`}>
                    {order.status.toUpperCase()}
                  </span>
                </div>
                
                {/* Date Formatting */}
                <p className={`small mb-3 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                  <div>Placed on: {new Date(order.createdAt).toLocaleDateString()}</div>
                  <div>Restaurant ID: {order.restaurantId}</div>
                </p>
                
                {/* Items List */}
                <div className="mb-4">
                  <span className="fw-semibold me-2">Items:</span>
                  {Array.isArray(order.items) ? order.items.join(', ') : 'No items'}
                </div>
                
                {/* Footer Row: Total Price */}
                <div className={`d-flex justify-content-between align-items-center border-top pt-3 ${isDarkMode ? 'border-secondary' : ''}`}>
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold text-primary fs-5">₪{Number(order.total).toFixed(2)}</span>
                </div>

              </div>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Orders;