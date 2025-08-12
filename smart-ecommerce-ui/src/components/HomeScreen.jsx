import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import aiService from '../services/aiService';

const HomeScreen = () => {
  const { user, loginUser, logoutUser, setView, cart } = useApp();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [aiConnectionStatus, setAiConnectionStatus] = useState({ connected: false, status: 'checking' });
  const [testResults, setTestResults] = useState(null);

  useEffect(() => {
    // Check AI backend connection when component mounts
    const checkConnection = async () => {
      console.log('🔍 Checking AI backend connection...');
      const status = await aiService.checkConnection();
      console.log('Connection status:', status);
      setAiConnectionStatus(status);
    };
    
    checkConnection();
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const testAIEndpoints = async () => {
    setTestResults({ status: 'testing', message: 'Testing AI endpoints...' });
    
    try {
      console.log('🔍 Starting AI endpoint tests...');
      
      // Test health endpoint
      console.log('Testing health endpoint...');
      const healthResponse = await aiService.checkConnection();
      console.log('Health response:', healthResponse);
      
      // Test status endpoint
      console.log('Testing status endpoint...');
      const statusResponse = await aiService.getAIStatus();
      console.log('Status response:', statusResponse);
      
      // Test ordering endpoint
      console.log('Testing ordering endpoint...');
      const orderingResponse = await aiService.processOrderingRequest('test birthday party items');
      console.log('Ordering response:', orderingResponse);
      
      // Test return endpoint
      console.log('Testing return endpoint...');
      const returnResponse = await aiService.processReturnRequest('test return request');
      console.log('Return response:', returnResponse);
      
      console.log('✅ All tests completed successfully');
      
      setTestResults({
        status: 'success',
        message: 'All AI endpoints tested successfully!',
        details: {
          health: healthResponse,
          status: statusResponse,
          ordering: orderingResponse.success ? 'Working' : 'Failed',
          returns: returnResponse.success ? 'Working' : 'Failed'
        }
      });
    } catch (error) {
      console.error('❌ Error during AI endpoint tests:', error);
      setTestResults({
        status: 'error',
        message: `Error testing AI endpoints: ${error.message}`,
        details: { error: error.toString() }
      });
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    // Mock login - in real app would validate credentials
    loginUser({
      name: 'John Doe',
      email: loginForm.email,
      isLoggedIn: true
    });
    setShowLoginModal(false);
    setLoginForm({ email: '', password: '' });
  };

  const handleStartOrder = () => {
    if (!user.isLoggedIn) {
      setShowLoginModal(true);
    } else {
      setView('ordering');
    }
  };

  const handleStartReturn = () => {
    if (!user.isLoggedIn) {
      setShowLoginModal(true);
    } else {
      setView('returns');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">
                  🛒 Smart Commerce
                </h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {cart.length > 0 && (
                <div className="relative">
                  <button className="p-2 text-gray-600 hover:text-gray-900">
                    <span className="sr-only">Cart</span>
                    🛒
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  </button>
                </div>
              )}
              
              {user.isLoggedIn ? (
                <div className="flex items-center space-x-4">
                  <span className="text-gray-700">Welcome, {user.name}</span>
                  <button
                    onClick={logoutUser}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* AI Connection Status */}
        <div className="mb-8 flex justify-center">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
            aiConnectionStatus.connected 
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              aiConnectionStatus.connected ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            AI Backend: {aiConnectionStatus.connected ? 'Connected' : 'Disconnected'}
            {aiConnectionStatus.status === 'checking' && ' (Checking...)'}
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Automate your shopping & returns
          </h2>
          <h3 className="text-2xl font-semibold text-primary-600 mt-2">
            with AI
          </h3>
          <p className="mt-6 max-w-3xl mx-auto text-xl text-gray-600">
            Experience the future of e-commerce with our AI-powered assistant that understands 
            your needs and handles your orders and returns intelligently.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-col sm:flex-row gap-6 justify-center items-center">
          <button
            onClick={handleStartOrder}
            className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-soft hover:shadow-lg transition-all transform hover:scale-105 min-w-[200px]"
          >
            🛍️ Start New Order
          </button>
          
          <button
            onClick={handleStartReturn}
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-soft hover:shadow-lg transition-all transform hover:scale-105 min-w-[200px]"
          >
            ↩️ Initiate Return
          </button>
        </div>

        {/* Additional Demo Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => setView('inventory-demo')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl text-base font-medium shadow-soft hover:shadow-lg transition-all transform hover:scale-105"
          >
            🎯 Try AI Inventory Demo
          </button>
        </div>

        {/* Test Connection Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={async () => {
              console.log('🔄 Manual connection test initiated...');
              setAiConnectionStatus({ connected: false, status: 'checking' });
              const status = await aiService.checkConnection();
              console.log('Manual connection test result:', status);
              setAiConnectionStatus(status);
            }}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            🔄 Test AI Connection
          </button>
        </div>

        {/* Test AI Endpoints Button */}
        <div className="mt-4 flex justify-center">
          <button
            onClick={testAIEndpoints}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            🧪 Test AI Endpoints
          </button>
        </div>

        {/* Test Results Display */}
        {testResults && (
          <div className="mt-6 max-w-2xl mx-auto">
            <div className={`p-4 rounded-lg ${
              testResults.status === 'success' ? 'bg-green-100 text-green-800' :
              testResults.status === 'error' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              <div className="font-medium mb-2">{testResults.message}</div>
              {testResults.details && (
                <div className="text-sm">
                  <pre className="whitespace-pre-wrap text-xs bg-white bg-opacity-50 p-2 rounded mt-2">
                    {JSON.stringify(testResults.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-soft hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Shopping</h3>
            <p className="text-gray-600">
              Describe what you need in natural language and let our AI find the perfect products for you.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-soft hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Recommendations</h3>
            <p className="text-gray-600">
              Get personalized product suggestions based on your preferences and shopping history.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-soft hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-4">🔄</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Hassle-free Returns</h3>
            <p className="text-gray-600">
              Easy return process with automatic eligibility checks and exchange suggestions.
            </p>
          </div>
        </div>

        {/* Recent Activity (if logged in) */}
        {user.isLoggedIn && (
          <div className="mt-16 bg-white rounded-2xl shadow-soft p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button className="p-4 text-left border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-colors">
                <div className="text-2xl mb-2">📋</div>
                <div className="font-medium text-gray-900">Order History</div>
                <div className="text-sm text-gray-600">View past orders</div>
              </button>
              
              <button className="p-4 text-left border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-colors">
                <div className="text-2xl mb-2">❤️</div>
                <div className="font-medium text-gray-900">Wishlist</div>
                <div className="text-sm text-gray-600">Saved items</div>
              </button>
              
              <button className="p-4 text-left border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-colors">
                <div className="text-2xl mb-2">🔔</div>
                <div className="font-medium text-gray-900">Notifications</div>
                <div className="text-sm text-gray-600">Order updates</div>
              </button>
              
              <button className="p-4 text-left border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-colors">
                <div className="text-2xl mb-2">⚙️</div>
                <div className="font-medium text-gray-900">Settings</div>
                <div className="text-sm text-gray-600">Account preferences</div>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Login</h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Login
                </button>
              </div>
            </form>
            
            <p className="mt-4 text-center text-sm text-gray-600">
              Demo: Use any email and password to login
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeScreen;

