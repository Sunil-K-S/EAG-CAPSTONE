import React from 'react';
import { useApp } from '../context/AppContext';

const CartSummary = ({ showCheckout = false, className = '' }) => {
  const { 
    cart, 
    cartTotal, 
    updateCartQuantity, 
    removeFromCart, 
    placeOrder,
    addAgentLog,
    addNotification
  } = useApp();

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(productId);
    } else {
      updateCartQuantity(productId, newQuantity);
    }
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      addNotification({ 
        type: 'error', 
        message: 'Your cart is empty!' 
      });
      return;
    }

    // Simulate order processing
    addAgentLog({
      agent: 'Order Processor',
      message: 'Validating cart items and checking availability...',
      status: 'processing'
    });

    setTimeout(() => {
      addAgentLog({
        agent: 'Payment Processor',
        message: 'Processing payment (simulated)...',
        status: 'processing'
      });

      setTimeout(() => {
        addAgentLog({
          agent: 'Order Confirmation',
          message: `Order placed successfully! Total: $${cartTotal.toFixed(2)}`,
          status: 'completed'
        });

        placeOrder();
        addNotification({ 
          type: 'success', 
          message: 'Order placed successfully! You will receive a confirmation email shortly.' 
        });
      }, 1500);
    }, 1000);
  };

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

  if (cart.length === 0 && !showCheckout) {
    return (
      <div className={`bg-white rounded-2xl shadow-soft p-6 text-center ${className}`}>
        <div className="text-4xl mb-3">🛒</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p className="text-gray-600 text-sm">
          Add some items to see them here
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl shadow-soft ${className}`}>
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          🛒 Cart Summary
          {cart.length > 0 && (
            <span className="ml-2 bg-primary-100 text-primary-800 text-sm px-2 py-1 rounded-full">
              {cart.length} items
            </span>
          )}
        </h3>
      </div>

      {cart.length === 0 ? (
        <div className="p-6 text-center">
          <div className="text-4xl mb-3">🛒</div>
          <h4 className="text-md font-medium text-gray-900 mb-2">Your cart is empty</h4>
          <p className="text-gray-600 text-sm">
            Add some items to see them here
          </p>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          <div className="p-6 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-xl">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                />
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">
                    {item.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    ${item.price} each
                  </p>
                  
                  <div className="flex items-center mt-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    
                    <span className="mx-3 min-w-[2rem] text-center font-medium">
                      {item.quantity}
                    </span>
                    
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 hover:text-red-800 text-sm mt-1"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="text-gray-900">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping:</span>
                <span className="text-green-600">FREE</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax (estimated):</span>
                <span className="text-gray-900">${(cartTotal * 0.08).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-300 pt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-primary-600">${(cartTotal * 1.08).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Estimated Delivery */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center text-sm">
                <span className="text-blue-600 mr-2">🚚</span>
                <span className="text-blue-800">
                  Estimated delivery: {estimatedDelivery.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            {showCheckout && (
              <div className="space-y-3">
                <button
                  onClick={handlePlaceOrder}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
                >
                  🛒 Place Order - ${(cartTotal * 1.08).toFixed(2)}
                </button>
                
                <button className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Continue Shopping
                </button>
              </div>
            )}
            
            {!showCheckout && (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">
                  Ready to checkout?
                </p>
                <button
                  onClick={handlePlaceOrder}
                  className="bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CartSummary;

