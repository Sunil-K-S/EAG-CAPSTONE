import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mockProducts, mockClarificationQuestions } from '../utils/mockData';
import aiService from '../services/aiService';
import AgentConversationPanel from './AgentConversationPanel';
import CartSummary from './CartSummary';
import ClarificationPanel from './ClarificationPanel';

const OrderingFlow = () => {
  const {
    setView,
    addAgentLog,
    clearAgentLogs,
    addToCart,
    selectedProducts,
    selectProduct,
    deselectProduct,
    currentQuestion,
    setCurrentQuestion,
    setProcessing,
    addNotification
  } = useApp();

  const [userInput, setUserInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showClarification, setShowClarification] = useState(false);
  const [searchStage, setSearchStage] = useState('input'); // 'input', 'suggestions', 'clarification', 'cart'

  useEffect(() => {
    clearAgentLogs();
    // Intentionally run only once on mount to avoid clearing logs on every re-render
  }, []);

  const simulateAIProcessing = async (query) => {
    setProcessing(true);
    
    try {
      // First check if AI backend is available
      const connectionStatus = await aiService.checkConnection();
      
      if (connectionStatus.connected) {
        addAgentLog({ 
          agent: 'AI System', 
          message: 'Connected to AI backend, processing request...', 
          status: 'processing' 
        });

        // Call the actual AI backend
        const aiResponse = await aiService.processOrderingRequest(query, {
          user_context: 'ordering',
          timestamp: new Date().toISOString()
        });

        if (aiResponse.success) {
          // Use AI response data
          const aiData = aiResponse.data;
          setSuggestions(aiData.products || mockProducts.slice(0, 4));
          
          // Add AI agent logs (normalized)
          const backendLogs = Array.isArray(aiResponse.agentLogs) ? aiResponse.agentLogs : [];
          if (backendLogs.length > 0) {
            backendLogs.forEach(log => {
              addAgentLog({
                id: log.id,
                timestamp: log.timestamp,
                agent: log.agent || 'AI Agent',
                message: log.message || log.details || 'Processing step completed',
                status: log.status || 'completed',
              });
            });
          } else {
            // Ensure at least one visible activity when backend logs are absent
            addAgentLog({ agent: 'AI System', message: 'Processing request...', status: 'processing' });
          }

          addAgentLog({ 
            agent: 'AI System', 
            message: `AI processed request successfully - found ${aiData.products?.length || 0} products`, 
            status: 'completed' 
          });
        } else {
          throw new Error(aiResponse.error || 'AI processing failed');
        }
      } else {
        // Fallback to local simulation if AI backend is not available
        addAgentLog({ 
          agent: 'System', 
          message: 'AI backend not available, using local simulation...', 
          status: 'warning' 
        });

        // Simulate AI agent workflow
        const agents = [
          { agent: 'Intent Analyzer', message: `Analyzing request: "${query}"`, delay: 500 },
          { agent: 'Product Retriever', message: 'Searching product database...', delay: 1000 },
          { agent: 'Relevance Scorer', message: 'Ranking products by relevance...', delay: 800 },
          { agent: 'Availability Checker', message: 'Checking stock levels...', delay: 600 },
          { agent: 'Suggestion Engine', message: 'Generating personalized recommendations...', delay: 700 }
        ];

        for (const agentStep of agents) {
          addAgentLog({ 
            agent: agentStep.agent, 
            message: agentStep.message, 
            status: 'processing' 
          });
          
          await new Promise(resolve => setTimeout(resolve, agentStep.delay));
          
          addAgentLog({ 
            agent: agentStep.agent, 
            message: agentStep.message, 
            status: 'completed' 
          });
        }

        // Simulate finding relevant products
        const relevantProducts = mockProducts.filter(product => 
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          product.category.toLowerCase().includes(query.toLowerCase()) ||
          query.toLowerCase().includes('birthday') ||
          query.toLowerCase().includes('party')
        );

        if (relevantProducts.length === 0) {
          setSuggestions(mockProducts.slice(0, 4));
        } else {
          setSuggestions(relevantProducts);
        }

        addAgentLog({ 
          agent: 'Local Simulation', 
          message: `Found ${relevantProducts.length || 4} relevant products (local mode)`, 
          status: 'completed' 
        });
      }
    } catch (error) {
      console.error('Error in AI processing:', error);
      addAgentLog({ 
        agent: 'Error Handler', 
        message: `Error: ${error.message}. Falling back to local simulation.`, 
        status: 'error' 
      });

      // Fallback to mock data
      setSuggestions(mockProducts.slice(0, 4));
      addAgentLog({ 
        agent: 'Fallback System', 
        message: 'Using fallback product suggestions', 
        status: 'completed' 
      });
    }

    setShowSuggestions(true);
    setSearchStage('suggestions');
    setProcessing(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    await simulateAIProcessing(userInput);
  };

  const handleProductSelect = (product) => {
    if (selectedProducts.find(p => p.id === product.id)) {
      deselectProduct(product.id);
    } else {
      selectProduct(product);
    }
  };

  const handleNeedClarification = () => {
    setShowClarification(true);
    setCurrentQuestion(mockClarificationQuestions[0]);
    setSearchStage('clarification');
    
    addAgentLog({
      agent: 'Clarification Agent',
      message: 'Requesting additional information to improve recommendations',
      status: 'processing'
    });
  };

  const handleClarificationComplete = () => {
    setShowClarification(false);
    setCurrentQuestion(null);
    setSearchStage('suggestions');
    
    addAgentLog({
      agent: 'Clarification Agent',
      message: 'Additional preferences received, updating suggestions...',
      status: 'completed'
    });
    
    addNotification({ 
      type: 'success', 
      message: 'Suggestions updated based on your preferences!' 
    });
  };

  const handleAddSelectedToCart = () => {
    selectedProducts.forEach(product => {
      addToCart(product);
    });
    
    setSearchStage('cart');
    addAgentLog({
      agent: 'Cart Manager',
      message: `Added ${selectedProducts.length} items to cart`,
      status: 'completed'
    });
  };

  const handleNewSearch = () => {
    setUserInput('');
    setSuggestions([]);
    setShowSuggestions(false);
    setShowClarification(false);
    setSearchStage('input');
    clearAgentLogs();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button
              onClick={() => setView('home')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              ← Back to Home
            </button>
            <h1 className="text-xl font-semibold text-gray-900">AI Shopping Assistant</h1>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Input */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                What would you like to order today?
              </h2>
              
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Describe what you need... (e.g., 'I need items for a birthday party', 'Looking for wireless headphones under $100')"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    rows="3"
                  />
                </div>
                
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={!userInput.trim()}
                    className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    🔍 Find Products
                  </button>
                  
                  {showSuggestions && (
                    <button
                      type="button"
                      onClick={handleNewSearch}
                      className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                      New Search
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* AI Suggestions */}
            {showSuggestions && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    AI Suggestions ({suggestions.length} items found)
                  </h3>
                  
                  <button
                    onClick={handleNeedClarification}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    Need better suggestions? →
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {suggestions.map(product => (
                    <div
                      key={product.id}
                      className={`border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
                        selectedProducts.find(p => p.id === product.id)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleProductSelect(product)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">
                            {product.name}
                          </h4>
                          <p className="text-sm text-gray-600 mb-1">
                            {product.category}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-semibold text-primary-600">
                              ${product.price}
                            </span>
                            <div className="flex items-center">
                              <span className="text-yellow-400 text-sm">★</span>
                              <span className="text-sm text-gray-600 ml-1">
                                {product.rating}
                              </span>
                            </div>
                          </div>
                          
                          <div className="mt-2 flex items-center justify-between">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              product.stock > 10 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
                            </span>
                            
                            {selectedProducts.find(p => p.id === product.id) && (
                              <span className="text-primary-600 text-sm font-medium">
                                ✓ Selected
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {selectedProducts.length > 0 && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">
                        {selectedProducts.length} items selected
                      </span>
                      <button
                        onClick={handleAddSelectedToCart}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      >
                        🛒 Add to Cart
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Clarification Panel */}
            {showClarification && (
              <ClarificationPanel onComplete={handleClarificationComplete} />
            )}

            {/* Cart Summary (when items added) */}
            {searchStage === 'cart' && (
              <CartSummary showCheckout={true} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Activity Panel */}
            <AgentConversationPanel />
            
            {/* Quick Tips */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                💡 Search Tips
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start space-x-2">
                  <span className="text-primary-500 font-medium">•</span>
                  <span>Be specific about your needs (e.g., "wireless headphones for gym")</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-primary-500 font-medium">•</span>
                  <span>Mention your budget range if you have one</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-primary-500 font-medium">•</span>
                  <span>Include the occasion or purpose</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-primary-500 font-medium">•</span>
                  <span>Ask for clarification if suggestions aren't quite right</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderingFlow;

