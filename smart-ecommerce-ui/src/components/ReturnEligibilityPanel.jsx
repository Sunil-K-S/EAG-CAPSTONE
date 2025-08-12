import React from 'react';

const ReturnEligibilityPanel = ({ order, eligibilityResult, onItemSelect, onBack }) => {
  if (!eligibilityResult) {
    return (
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Checking Return Eligibility...
        </h3>
        
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <span className="ml-3 text-gray-600">Analyzing return policy...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-soft p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Return Eligibility for Order {order.id}
      </h3>
      
      {/* Eligibility Status */}
      <div className={`p-4 rounded-xl mb-6 ${
        eligibilityResult.eligible 
          ? 'bg-green-50 border border-green-200' 
          : 'bg-red-50 border border-red-200'
      }`}>
        <div className="flex items-center mb-2">
          <span className="text-2xl mr-3">
            {eligibilityResult.eligible ? '✅' : '❌'}
          </span>
          <div>
            <p className={`font-semibold ${
              eligibilityResult.eligible ? 'text-green-800' : 'text-red-800'
            }`}>
              {eligibilityResult.eligible ? 'Return Eligible' : 'Return Not Eligible'}
            </p>
            <p className={`text-sm ${
              eligibilityResult.eligible ? 'text-green-600' : 'text-red-600'
            }`}>
              {eligibilityResult.reason}
            </p>
          </div>
        </div>
        
        {eligibilityResult.eligible && eligibilityResult.daysLeft > 0 && (
          <div className="bg-white p-3 rounded-lg border border-green-300">
            <p className="text-sm text-green-800">
              <span className="font-medium">⏰ Time remaining:</span> {eligibilityResult.daysLeft} days
            </p>
            <p className="text-xs text-green-600 mt-1">
              Return window closes on {new Date(Date.now() + eligibilityResult.daysLeft * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </p>
          </div>
        )}
        
        {!eligibilityResult.eligible && (
          <div className="bg-white p-3 rounded-lg border border-red-300">
            <p className="text-sm text-red-800">
              <span className="font-medium">Return window:</span> {eligibilityResult.returnWindow}
            </p>
            <p className="text-xs text-red-600 mt-1">
              Contact customer service for special circumstances
            </p>
          </div>
        )}
      </div>

      {/* Items Selection */}
      {eligibilityResult.eligible ? (
        <div>
          <h4 className="font-medium text-gray-900 mb-3">
            Select the item you want to return:
          </h4>
          
          <div className="space-y-3">
            {order.items.map(item => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 cursor-pointer transition-all hover:shadow-sm"
                onClick={() => onItemSelect(item)}
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{item.name}</h5>
                    <p className="text-sm text-gray-600">{item.category}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-500">
                        Qty: {item.quantity} • ${item.price} each
                      </span>
                      <span className="text-primary-600 font-medium">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-gray-400">
                    →
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-6">
          <div className="text-4xl mb-3">📞</div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            Need Help?
          </h4>
          <p className="text-gray-600 mb-4">
            While this order is outside the standard return window, our customer service team may be able to help with special circumstances.
          </p>
          
          <div className="space-y-3">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
              Contact Customer Service
            </button>
            
            <button className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors">
              Check Exchange Options
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={onBack}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          ← Back to Orders
        </button>
        
        {!eligibilityResult.eligible && (
          <button
            onClick={onBack}
            className="text-orange-600 hover:text-orange-700 font-medium"
          >
            Try Different Order
          </button>
        )}
      </div>

      {/* Return Policy Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">
          📋 Return Policy Summary
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
          <div>
            <span className="font-medium">Standard Window:</span> 30 days
          </div>
          <div>
            <span className="font-medium">Condition:</span> Original packaging
          </div>
          <div>
            <span className="font-medium">Refund Time:</span> 5-7 business days
          </div>
          <div>
            <span className="font-medium">Return Shipping:</span> Free for defects
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnEligibilityPanel;

