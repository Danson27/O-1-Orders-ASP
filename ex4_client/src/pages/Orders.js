import React from 'react';

function Orders({ isDarkMode }) {
  // EXACT match to the Assignment 3 Order Model
  const dummyOrders = [
    {
      id: "1",
      restaurantId: "2",
      items: ["Spicy Tuna Roll", "Edamame"],
      total: 53,
      status: "delivered",
      createdAt: "2026-06-07T18:30:00.000Z"
    },
    {
      id: "2",
      restaurantId: "1",
      items: ["Classic Burger", "French Fries"],
      total: 60,
      status: "pending",
      createdAt: new Date().toISOString()
    }
  ];

  return (
    <div className="container mt-5 mb-5">
      <h2 className="fw-bold mb-4">Your Past Orders</h2>
      
      {/* 1-column grid for a clean, vertical list of orders */}
      <div className="row row-cols-1 g-4 w-75 mx-auto">
        {dummyOrders.map(order => (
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
                  {order.items.join(', ')}
                </div>
                
                {/* Footer Row: Total Price */}
                <div className={`d-flex justify-content-between align-items-center border-top pt-3 ${isDarkMode ? 'border-secondary' : ''}`}>
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold text-primary fs-5">₪{Number(order.total).toFixed(2)}</span>
                </div>

              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;