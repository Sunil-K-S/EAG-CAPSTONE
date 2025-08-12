import React, { useState, useEffect } from 'react';
import { 
  searchProductsByQuery, 
  getProductsByCategory, 
  getProductsByTags,
  getRelatedProducts,
  getInventorySummary,
  getLowStockAlerts
} from '../utils/mockData';

const InventoryDemo = () => {
  const [userQuery, setUserQuery] = useState('I need items for birthday party');
  const [searchResults, setSearchResults] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState({});
  const [inventorySummary, setInventorySummary] = useState({});
  const [lowStockAlerts, setLowStockAlerts] = useState([]);

  // Simulate AI agent processing
  const processUserRequest = (query) => {
    console.log('🤖 AI Agent: Processing user request:', query);
    
    // Step 1: Intent Analysis
    const intentAnalysis = analyzeIntent(query);
    console.log('🎯 Intent Analysis:', intentAnalysis);
    
    // Step 2: Product Search
    const results = searchProductsByQuery(query);
    console.log('🔍 Product Search Results:', results);
    
    // Step 3: AI Recommendations
    const recommendations = generateRecommendations(query, results);
    console.log('💡 AI Recommendations:', recommendations);
    
    // Step 4: Context-Aware Suggestions
    const contextSuggestions = generateContextSuggestions(query, results);
    console.log('🎭 Context Suggestions:', contextSuggestions);
    
    setSearchResults(results);
    setAiAnalysis({
      intent: intentAnalysis,
      recommendations,
      contextSuggestions,
      processingSteps: [
        'Intent Analysis: Understanding user needs',
        'Product Search: Finding relevant items',
        'AI Recommendations: Suggesting best options',
        'Context Suggestions: Adding related items'
      ]
    });
  };

  const analyzeIntent = (query) => {
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('birthday') && queryLower.includes('party')) {
      return {
        primaryIntent: 'birthday_party_planning',
        confidence: 0.95,
        entities: ['birthday', 'party', 'items'],
        category: 'party_supplies',
        urgency: 'medium',
        estimatedBudget: '$50-$100',
        partySize: '6-10 guests'
      };
    }
    
    if (queryLower.includes('return')) {
      return {
        primaryIntent: 'product_return',
        confidence: 0.90,
        entities: ['return', 'item'],
        category: 'returns',
        urgency: 'high'
      };
    }
    
    return {
      primaryIntent: 'general_shopping',
      confidence: 0.70,
      entities: ['items'],
      category: 'general'
    };
  };

  const generateRecommendations = (query, products) => {
    const intent = analyzeIntent(query);
    
    if (intent.primaryIntent === 'birthday_party_planning') {
      return {
        essentialItems: products.filter(p => 
          p.tags.includes('birthday') && p.tags.includes('party')
        ).slice(0, 3),
        complementaryItems: products.filter(p => 
          p.relatedCategories.includes('party_decorations')
        ).slice(0, 2),
        budgetOptimization: products.filter(p => 
          p.price < 20 && p.tags.includes('party')
        ).slice(0, 2)
      };
    }
    
    return {
      topResults: products.slice(0, 5),
      relatedCategories: [...new Set(products.map(p => p.category))]
    };
  };

  const generateContextSuggestions = (query, products) => {
    const intent = analyzeIntent(query);
    
    if (intent.primaryIntent === 'birthday_party_planning') {
      return {
        partySize: 'Consider party size for quantities',
        ageGroup: 'Age-appropriate decorations and favors',
        budget: 'Mix of essential and premium items',
        timing: 'Check delivery times for party date',
        alternatives: 'Similar items if favorites are out of stock'
      };
    }
    
    return {
      general: 'Browse related categories',
      popular: 'Check trending items',
      deals: 'Look for current promotions'
    };
  };

  useEffect(() => {
    // Load inventory summary and alerts
    setInventorySummary(getInventorySummary());
    setLowStockAlerts(getLowStockAlerts());
    
    // Process initial query
    processUserRequest(userQuery);
  }, []);

  const handleQueryChange = (e) => {
    setUserQuery(e.target.value);
  };

  const handleSearch = () => {
    processUserRequest(userQuery);
  };

  const handleQueryExample = (example) => {
    setUserQuery(example);
    processUserRequest(example);
  };

  const queryExamples = [
    'I need items for birthday party',
    'Return the blue sneakers',
    'Looking for party decorations',
    'Need tableware for 10 guests',
    'Birthday balloons and banners'
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          🎯 AI Inventory System Demo
        </h1>
        <p className="text-lg text-gray-600">
          See how the AI agent intelligently processes user requests and finds relevant products
        </p>
      </div>

      {/* Query Input Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">🔍 User Query</h2>
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={userQuery}
            onChange={handleQueryChange}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Type your request here..."
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {queryExamples.map((example, index) => (
              <button
                key={index}
                onClick={() => handleQueryExample(example)}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      {aiAnalysis.intent && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">🤖 AI Agent Analysis</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Intent Analysis */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">🎯 Intent Analysis</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Primary Intent:</strong> {aiAnalysis.intent.primaryIntent}</p>
                <p><strong>Confidence:</strong> {(aiAnalysis.intent.confidence * 100).toFixed(0)}%</p>
                <p><strong>Category:</strong> {aiAnalysis.intent.category}</p>
                {aiAnalysis.intent.urgency && (
                  <p><strong>Urgency:</strong> {aiAnalysis.intent.urgency}</p>
                )}
                {aiAnalysis.intent.estimatedBudget && (
                  <p><strong>Estimated Budget:</strong> {aiAnalysis.intent.estimatedBudget}</p>
                )}
                {aiAnalysis.intent.partySize && (
                  <p><strong>Party Size:</strong> {aiAnalysis.intent.partySize}</p>
                )}
              </div>
            </div>

            {/* Processing Steps */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">⚙️ Processing Steps</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-green-800">
                {aiAnalysis.processingSteps?.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* AI Recommendations */}
          {aiAnalysis.recommendations && (
            <div className="mt-6">
              <h3 className="font-semibold mb-3">💡 AI Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {aiAnalysis.recommendations.essentialItems && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <h4 className="font-medium text-yellow-900 mb-2">🎂 Essential Items</h4>
                    <div className="text-sm text-yellow-800">
                      {aiAnalysis.recommendations.essentialItems.map((item, index) => (
                        <p key={index}>• {item.name}</p>
                      ))}
                    </div>
                  </div>
                )}
                
                {aiAnalysis.recommendations.complementaryItems && (
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <h4 className="font-medium text-purple-900 mb-2">🎨 Complementary Items</h4>
                    <div className="text-sm text-purple-800">
                      {aiAnalysis.recommendations.complementaryItems.map((item, index) => (
                        <p key={index}>• {item.name}</p>
                      ))}
                    </div>
                  </div>
                )}
                
                {aiAnalysis.recommendations.budgetOptimization && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">💰 Budget Options</h4>
                    <div className="text-sm text-green-800">
                      {aiAnalysis.recommendations.budgetOptimization.map((item, index) => (
                        <p key={index}>• {item.name} - ${item.price}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">
            📦 Search Results ({searchResults.length} items found)
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults.map((product) => (
              <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-3"
                />
                <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-2">{product.description}</p>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-2xl font-bold text-blue-600">${product.price}</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    product.stock > 20 ? 'bg-green-100 text-green-800' : 
                    product.stock > 10 ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {product.stock > 20 ? 'In Stock' : 
                     product.stock > 10 ? 'Low Stock' : 'Very Low Stock'}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {product.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
                
                <div className="text-xs text-gray-500">
                  <p><strong>Category:</strong> {product.category} → {product.subcategory}</p>
                  <p><strong>Rating:</strong> ⭐ {product.rating}/5</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Summary */}
      {inventorySummary.totalProducts > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">📊 Inventory Summary</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{inventorySummary.totalProducts}</div>
              <div className="text-sm text-blue-800">Total Products</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{inventorySummary.totalCategories}</div>
              <div className="text-sm text-green-800">Categories</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-yellow-600">{inventorySummary.lowStockItems}</div>
              <div className="text-sm text-yellow-800">Low Stock Items</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">
                ${inventorySummary.categories?.party_supplies?.totalValue?.toFixed(0) || 0}
              </div>
              <div className="text-sm text-purple-800">Party Supplies Value</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <div>
              <h3 className="font-semibold mb-3">📂 Category Breakdown</h3>
              <div className="space-y-2">
                {Object.entries(inventorySummary.categories || {}).map(([category, data]) => (
                  <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="capitalize">{category.replace('_', ' ')}</span>
                    <span className="text-sm text-gray-600">
                      {data.count} items (${data.totalValue.toFixed(0)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Low Stock Alerts */}
            <div>
              <h3 className="font-semibold mb-3">⚠️ Low Stock Alerts</h3>
              <div className="space-y-2">
                {lowStockAlerts.map((alert) => (
                  <div key={alert.productId} className={`p-2 rounded text-sm ${
                    alert.urgency === 'critical' ? 'bg-red-50 text-red-800' : 'bg-yellow-50 text-yellow-800'
                  }`}>
                    <strong>{alert.productName}</strong> - {alert.currentStock} left
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                      alert.urgency === 'critical' ? 'bg-red-200' : 'bg-yellow-200'
                    }`}>
                      {alert.urgency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryDemo;
