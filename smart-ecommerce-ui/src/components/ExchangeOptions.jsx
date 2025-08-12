import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockProducts } from '../utils/mockData';

const ExchangeOptions = ({ returnRequest, onComplete }) => {
  const [selectedOption, setSelectedOption] = useState('');
  const [selectedExchangeItem, setSelectedExchangeItem] = useState(null);
  const { addAgentLog, addNotification } = useApp();

  const exchangeOptions = [
    {
      id: 'refund',
      title: 'Full Refund',
      description: 'Get your money back to original payment method',
      icon: '💰',
      processingTime: '5-7 business days'
    },
    {
      id: 'store-credit',
      title: 'Store Credit',
      description: 'Get 110% value as store credit for future purchases',
      icon: '🎁',
      processingTime: 'Immediate',
      bonus: '+10% bonus value'
    },
    {
      id: 'exchange',
      title: 'Exchange Item',
      description: 'Swap for a different size, color, or similar item',
      icon: '🔄',
      processingTime: '3-5 business days'
    }
  ];

  // Mock similar items for exchange
  const similarItems = mockProducts.filter(product => 
    product.category === returnRequest.item.category && product.id !== returnRequest.item.id
  ).slice(0, 3);

  const handleOptionSelect = (optionId) => {
    setSelectedOption(optionId);
    
    addAgentLog({
      agent: 'Return Options',
      message: `Selected option: ${exchangeOptions.find(opt => opt.id === optionId)?.title}`,
      status: 'completed'
    });
  };

  const handleExchangeItemSelect = (item) => {
    setSelectedExchangeItem(item);
    
    addAgentLog({
      agent: 'Exchange Processor',
      message: `Selected exchange item: ${item.name}`,
      status: 'completed'
    });
  };

  const handleConfirm = () => {
    if (!selectedOption) {
      addNotification({ type: 'error', message: 'Please select a return option' });
      return;
    }

    if (selectedOption === 'exchange' && !selectedExchangeItem) {
      addNotification({ type: 'error', message: 'Please select an item to exchange with' });
      return;
    }

    // Process the return
    addAgentLog({
      agent: 'Return Processor',
      message: 'Processing return request...',
      status: 'processing'
    });

    setTimeout(() => {
      const option = exchangeOptions.find(opt => opt.id === selectedOption);
      
      addAgentLog({
        agent: 'Return Processor',
        message: `Return processed successfully! ${option.title} initiated.`,
        status: 'completed'
      });

      addNotification({ 
        type: 'success', 
        message: `${option.title} request submitted! Processing time: ${option.processingTime}` 
      });

      onComplete();
    }, 2000);
  };

  const calculateRefundAmount = () => {
    const baseAmount = returnRequest.item.price * returnRequest.item.quantity;
    if (selectedOption === 'store-credit') {
      return baseAmount * 1.1; // 10% bonus
    }
    return baseAmount;
  };

  return (
    <div className="bg-white rounded-2xl shadow-soft p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Choose Your Return Option
      </h3>
      
      <div className="space-y-4 mb-6">
        {exchangeOptions.map(option => (
          <div
            key={option.id}
            className={`border rounded-xl p-4 cursor-pointer transition-all hover:shadow-sm ${
              selectedOption === option.id
                ? 'border-orange-500 bg-orange-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handleOptionSelect(option.id)}
          >
            <div className="flex items-start space-x-4">
              <div className="text-2xl">{option.icon}</div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-gray-900">{option.title}</h4>
                  {option.bonus && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      {option.bonus}
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{option.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Processing time: {option.processingTime}</span>
                  {(option.id === 'refund' || option.id === 'store-credit') && (
                    <span className="font-medium text-green-600">
                      ${calculateRefundAmount().toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                selectedOption === option.id
                  ? 'border-orange-500 bg-orange-500'
                  : 'border-gray-300'
              }`}>
                {selectedOption === option.id && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Exchange Item Selection */}
      {selectedOption === 'exchange' && (
        <div className="border-t border-gray-200 pt-6">
          <h4 className="font-medium text-gray-900 mb-3">
            Select an item to exchange with:
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {similarItems.map(item => (
              <div
                key={item.id}
                className={`border rounded-xl p-3 cursor-pointer transition-all hover:shadow-sm ${
                  selectedExchangeItem?.id === item.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleExchangeItemSelect(item)}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-24 object-cover rounded-lg mb-2"
                />
                
                <h5 className="font-medium text-gray-900 text-sm truncate">
                  {item.name}
                </h5>
                <p className="text-xs text-gray-600">{item.category}</p>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-semibold text-primary-600">
                    ${item.price}
                  </span>
                  <div className="flex items-center">
                    <span className="text-yellow-400 text-xs">★</span>
                    <span className="text-xs text-gray-600 ml-1">{item.rating}</span>
                  </div>
                </div>

                {/* Price difference indicator */}
                {selectedExchangeItem?.id === item.id && (
                  <div className="mt-2 text-xs">
                    {item.price > returnRequest.item.price ? (
                      <span className="text-orange-600">
                        +${(item.price - returnRequest.item.price).toFixed(2)} additional
                      </span>
                    ) : item.price < returnRequest.item.price ? (
                      <span className="text-green-600">
                        ${(returnRequest.item.price - item.price).toFixed(2)} credit
                      </span>
                    ) : (
                      <span className="text-green-600">Even exchange</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {selectedExchangeItem && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Exchange Summary:</span> {returnRequest.item.name} → {selectedExchangeItem.name}
              </p>
              {selectedExchangeItem.price !== returnRequest.item.price && (
                <p className="text-xs text-blue-600 mt-1">
                  {selectedExchangeItem.price > returnRequest.item.price 
                    ? `You'll be charged an additional $${(selectedExchangeItem.price - returnRequest.item.price).toFixed(2)}`
                    : `You'll receive a credit of $${(returnRequest.item.price - selectedExchangeItem.price).toFixed(2)}`
                  }
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Confirmation */}
      <div className="border-t border-gray-200 pt-6">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            <p><span className="font-medium">Returning:</span> {returnRequest.item.name}</p>
            <p><span className="font-medium">Reason:</span> {returnRequest.reason}</p>
          </div>
          
          <button
            onClick={handleConfirm}
            disabled={!selectedOption || (selectedOption === 'exchange' && !selectedExchangeItem)}
            className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Confirm Return
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExchangeOptions;

