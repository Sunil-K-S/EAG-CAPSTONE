import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mockOrders, mockReturnReasons, mockRAGSuggestions } from '../utils/mockData';
import aiService from '../services/aiService';
import AgentConversationPanel from './AgentConversationPanel';
import ImageUpload from './ImageUpload';
import ReturnEligibilityPanel from './ReturnEligibilityPanel';
import ExchangeOptions from './ExchangeOptions';
import RAGSuggestionPanel from './RAGSuggestionPanel';

const ReturnFlow = () => {
  const {
    setView,
    addAgentLog,
    clearAgentLogs,
    setReturnRequest,
    returnRequest,
    setProcessing,
    addNotification
  } = useApp();

  const [userInput, setUserInput] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [currentStep, setCurrentStep] = useState('input'); // 'input', 'select-order', 'eligibility', 'details', 'options', 'complete'
  const [eligibilityResult, setEligibilityResult] = useState(null);

  useEffect(() => {
    clearAgentLogs();
    // Intentionally run only once on mount to avoid clearing logs on every re-render
  }, []);

  const simulateReturnProcessing = async (query) => {
    setProcessing(true);
    
    try {
      // First check if AI backend is available
      const connectionStatus = await aiService.checkConnection();
      
      if (connectionStatus.connected) {
        addAgentLog({ 
          agent: 'AI System', 
          message: 'Connected to AI backend, processing return request...', 
          status: 'processing' 
        });

        // Call the actual AI backend
        const aiResponse = await aiService.processReturnRequest(query, {
          user_context: 'return',
          timestamp: new Date().toISOString()
        }, []);

        if (aiResponse.success) {
          // Use AI response data
          const aiData = aiResponse.data;
          
          // Add AI agent logs
          if (aiResponse.agentLogs && aiResponse.agentLogs.length > 0) {
            aiResponse.agentLogs.forEach(log => {
              addAgentLog({
                id: log.id,
                timestamp: log.timestamp,
                agent: log.agent || 'AI Agent',
                message: log.message || log.details || 'Processing step completed',
                status: log.status || 'completed'
              });
            });
          }

          addAgentLog({ 
            agent: 'AI System', 
            message: `AI processed return request successfully`, 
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
          { agent: 'Return Intent Analyzer', message: `Analyzing return request: "${query}"`, delay: 500 },
          { agent: 'Order Retriever', message: 'Searching your order history...', delay: 800 },
          { agent: 'Policy Checker', message: 'Checking return policies and eligibility...', delay: 1000 },
          { agent: 'Recommendation Engine', message: 'Generating alternative suggestions...', delay: 600 }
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

        addAgentLog({ 
          agent: 'Local Simulation', 
          message: `Found ${mockOrders.length} recent orders to review (local mode)`, 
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

      // Fallback to local simulation
      addAgentLog({ 
        agent: 'Fallback System', 
        message: 'Using fallback return processing', 
        status: 'completed' 
      });
    }

    setProcessing(false);
    setCurrentStep('select-order');
  };

  const handleInitiateReturn = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    await simulateReturnProcessing(userInput);
  };

  const handleOrderSelect = async (order) => {
    setSelectedOrder(order);
    setCurrentStep('eligibility');
    setProcessing(true);

    addAgentLog({
      agent: 'Eligibility Checker',
      message: `Checking return eligibility for order ${order.id}...`,
      status: 'processing'
    });

    try {
      // Call backend with specific order info to compute eligibility
      const aiResponse = await aiService.processReturnRequest(
        userInput || `Return request for order ${order.id}`,
        {
          id: order.id,
          date: order.date,
          items: order.items
        },
        []
      );

      if (aiResponse.success) {
        const aiData = aiResponse.data || {};

        // Ingest backend agent logs if provided
        if (aiResponse.agentLogs && aiResponse.agentLogs.length > 0) {
          aiResponse.agentLogs.forEach(log => {
            addAgentLog({
              id: log.id,
              timestamp: log.timestamp,
              agent: log.agent || 'AI Agent',
              message: log.message || log.details || 'Processing step completed',
              status: log.status || 'completed'
            });
          });
        }

        // Map backend return fields to eligibility panel shape
        const details = aiData.eligibility_details || {};
        const policy = aiData.return_policy || aiData.policy_info || {};
        const computed = {
          eligible: details.eligible !== undefined ? details.eligible : aiData.eligibility === 'eligible',
          reason: details.reason || (aiData.eligibility === 'eligible' ? 'Within return window' : 'Return window expired'),
          daysLeft: details.daysLeft ?? 0,
          returnWindow: details.returnWindow || policy.return_window || '30 days'
        };

        setEligibilityResult(computed);

        addAgentLog({
          agent: 'Eligibility Checker',
          message: computed.eligible
            ? `✓ Return eligible - ${computed.daysLeft} days remaining`
            : `✗ Return not eligible - ${computed.reason}`,
          status: 'completed'
        });
      } else {
        throw new Error(aiResponse.error || 'Eligibility check failed');
      }
    } catch (err) {
      // Fallback to local simulation if backend fails
      const result = {
        eligible: order.returnEligible,
        reason: order.returnEligible ? 'Within return window' : 'Return window expired',
        daysLeft: order.returnEligible ? Math.floor(Math.random() * 15) + 1 : 0,
        returnWindow: order.returnWindow
      };

      setEligibilityResult(result);
      addAgentLog({
        agent: 'Eligibility Checker',
        message: result.eligible 
          ? `✓ Return eligible - ${result.daysLeft} days remaining`
          : `✗ Return not eligible - ${result.reason}`,
        status: 'completed'
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleItemSelect = (item) => {
    setSelectedItem(item);
    setCurrentStep('details');
    
    addAgentLog({
      agent: 'Return Processor',
      message: `Selected item: ${item.name} for return`,
      status: 'completed'
    });
  };

  const handleReturnSubmit = () => {
    if (!returnReason) {
      addNotification({ type: 'error', message: 'Please select a return reason' });
      return;
    }

    const returnData = {
      order: selectedOrder,
      item: selectedItem,
      reason: returnReason,
      images: uploadedImages,
      requestDate: new Date().toISOString(),
      status: 'processing'
    };

    setReturnRequest(returnData);
    setCurrentStep('options');
    
    addAgentLog({
      agent: 'Return Processor',
      message: 'Return request submitted successfully',
      status: 'completed'
    });
    
    addNotification({ 
      type: 'success', 
      message: 'Return request submitted! We will process it within 24 hours.' 
    });
  };

  const handleNewReturn = () => {
    setUserInput('');
    setSelectedOrder(null);
    setSelectedItem(null);
    setReturnReason('');
    setUploadedImages([]);
    setCurrentStep('input');
    setEligibilityResult(null);
    setReturnRequest(null);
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
            <h1 className="text-xl font-semibold text-gray-900">AI Return Assistant</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Return Request Input */}
            {currentStep === 'input' && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  What would you like to return?
                </h2>
                
                <form onSubmit={handleInitiateReturn} className="space-y-4">
                  <div>
                    <textarea
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="Describe what you want to return... (e.g., 'Return the blue sneakers from last week', 'The headphones aren't working properly')"
                      className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                      rows="3"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={!userInput.trim()}
                    className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    🔍 Find My Orders
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Order Selection */}
            {currentStep === 'select-order' && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Select the order containing the item you want to return
                </h3>
                
                <div className="space-y-4">
                  {mockOrders.map(order => (
                    <div
                      key={order.id}
                      className={`border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
                        selectedOrder?.id === order.id
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleOrderSelect(order)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">Order {order.id}</h4>
                          <p className="text-sm text-gray-600">Ordered on {order.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">${order.total}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            order.returnEligible 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {order.returnEligible ? 'Return Eligible' : 'Return Expired'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {order.items.map(item => (
                          <div key={item.id} className="flex items-center space-x-3 bg-gray-50 p-2 rounded-lg">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 object-cover rounded"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{item.name}</p>
                              <p className="text-xs text-gray-600">Qty: {item.quantity} • ${item.price}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-between">
                  <button
                    onClick={handleNewReturn}
                    className="text-gray-600 hover:text-gray-800 font-medium"
                  >
                    ← New Search
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Eligibility Check */}
            {currentStep === 'eligibility' && selectedOrder && (
              <ReturnEligibilityPanel 
                order={selectedOrder}
                eligibilityResult={eligibilityResult}
                onItemSelect={handleItemSelect}
                onBack={() => setCurrentStep('select-order')}
              />
            )}

            {/* Step 4: Return Details */}
            {currentStep === 'details' && selectedItem && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Return Details for {selectedItem.name}
                </h3>
                
                <div className="space-y-6">
                  {/* Return Reason */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reason for return *
                    </label>
                    <select
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="">Select a reason...</option>
                      {mockReturnReasons.map((reason, index) => (
                        <option key={index} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload images (optional)
                    </label>
                    <p className="text-xs text-gray-600 mb-3">
                      Photos help us process your return faster
                    </p>
                    <ImageUpload 
                      onImagesChange={setUploadedImages}
                      maxImages={5}
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="flex justify-between pt-4">
                    <button
                      onClick={() => setCurrentStep('eligibility')}
                      className="text-gray-600 hover:text-gray-800 font-medium"
                    >
                      ← Back to Items
                    </button>
                    
                    <button
                      onClick={handleReturnSubmit}
                      disabled={!returnReason}
                      className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                      Submit Return Request
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Exchange/Refund Options */}
            {currentStep === 'options' && returnRequest && (
              <div className="space-y-6">
                <ExchangeOptions 
                  returnRequest={returnRequest}
                  onComplete={() => setCurrentStep('complete')}
                />
                
                <RAGSuggestionPanel suggestions={mockRAGSuggestions[0]} />
              </div>
            )}

            {/* Step 6: Complete */}
            {currentStep === 'complete' && (
              <div className="bg-white rounded-2xl shadow-soft p-6 text-center">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Return Request Submitted Successfully!
                </h3>
                <p className="text-gray-600 mb-6">
                  We'll process your return within 24 hours and send you updates via email.
                </p>
                
                <div className="space-y-3">
                  <button
                    onClick={handleNewReturn}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Return Another Item
                  </button>
                  
                  <button
                    onClick={() => setView('home')}
                    className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Activity Panel */}
            <AgentConversationPanel />
            
            {/* Return Policy Info */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📋 Return Policy
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start space-x-2">
                  <span className="text-orange-500 font-medium">•</span>
                  <span>30-day return window for most items</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-orange-500 font-medium">•</span>
                  <span>Items must be in original condition</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-orange-500 font-medium">•</span>
                  <span>Free return shipping on defective items</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-orange-500 font-medium">•</span>
                  <span>Refunds processed within 5-7 business days</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnFlow;

