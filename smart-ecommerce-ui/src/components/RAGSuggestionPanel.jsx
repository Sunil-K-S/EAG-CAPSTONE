import React from 'react';

const RAGSuggestionPanel = ({ suggestions, className = '' }) => {
  if (!suggestions || !suggestions.suggestions.length) {
    return null;
  }

  return (
    <div className={`bg-white rounded-2xl shadow-soft p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        🎯 {suggestions.title}
      </h3>
      
      <div className="space-y-4">
        {suggestions.suggestions.map((item, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
              />
              
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 truncate">
                  {item.name}
                </h4>
                <p className="text-sm text-gray-600">{item.category}</p>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-lg font-semibold text-primary-600">
                    ${item.price}
                  </span>
                  <div className="flex items-center">
                    <span className="text-yellow-400 text-sm">★</span>
                    <span className="text-sm text-gray-600 ml-1">{item.rating}</span>
                  </div>
                </div>
                
                {item.reason && (
                  <div className="mt-2">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      {item.reason}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col space-y-2">
                <button className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors">
                  View
                </button>
                <button className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">🤖</div>
          <div>
            <h4 className="text-sm font-medium text-purple-900">AI-Powered Recommendations</h4>
            <p className="text-xs text-purple-700">
              These suggestions are based on customer behavior patterns and your preferences
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RAGSuggestionPanel;

