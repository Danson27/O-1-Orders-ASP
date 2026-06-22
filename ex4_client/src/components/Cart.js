import React from 'react';

function Cart({ cartItems, isDarkMode, closeCart, handleCheckout }) {
  // A quick math function to add up the price of everything in the cart array
  const total = cartItems.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <>
      {/* 1. The Dark Overlay Background (clicks to close) */}
      <div 
        className="fixed-top w-100 h-100 bg-black opacity-50" 
        style={{ zIndex: 1040 }} 
        onClick={closeCart}
      ></div>

      {/* 2. The Cart Drawer */}
      <div 
        className={`fixed-top h-100 shadow-lg ${isDarkMode ? 'bg-dark text-white border-start border-secondary' : 'bg-white text-dark'}`} 
        style={{ width: '350px', left: 'auto', right: 0, zIndex: 1050 }}
      >
        <div className="d-flex flex-column h-100 p-4">
          
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
            <h4 className="fw-bold mb-0">Your Order</h4>
            <button onClick={closeCart} className="btn-close" style={{ filter: isDarkMode ? 'invert(1)' : 'none' }}></button>
          </div>

          {/* Cart Items List */}
          <div className="flex-grow-1 overflow-auto">
            {cartItems.length === 0 ? (
              // Swapped the hardcoded text-muted for a dynamic text color!
              <div className={`text-center mt-5 ${isDarkMode ? 'text-light' : 'text-muted'}`}>
                <h5>Empty cart</h5>
                <p className="small">Add some items from the menu!</p>
              </div>
            ) : (
              cartItems.map((item, index) => (
                <div key={index} className="d-flex justify-content-between mb-3">
                  <span className="fw-semibold">1x {item.name}</span>
                  <span>₪{Number(item.price).toFixed(2)}</span>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Button */}
          <div className="border-top pt-4 mt-3">
            <div className="d-flex justify-content-between mb-3 fs-5 fw-bold">
              <span>Total</span>
              <span>₪{total.toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckout} 
              disabled={cartItems.length === 0}
              className="btn btn-primary w-100 py-3 fw-bold fs-5 rounded-3"
            >
              Checkout
            </button>
          </div>

        </div>
      </div>
    </>
  );
}

export default Cart;
