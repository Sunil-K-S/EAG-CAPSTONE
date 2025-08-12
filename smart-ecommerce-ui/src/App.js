import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import HomeScreen from './components/HomeScreen';
import OrderingFlow from './components/OrderingFlow';
import ReturnFlow from './components/ReturnFlow';
import InventoryDemo from './components/InventoryDemo';

// Notification Component
const NotificationContainer = () => {
  const { notifications, removeNotification } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 space-y-2 z-50">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`max-w-sm w-full p-4 rounded-lg shadow-lg border-l-4 transition-all duration-300 ${
            notification.type === 'success'
              ? 'bg-green-50 border-green-500 text-green-800'
              : notification.type === 'error'
              ? 'bg-red-50 border-red-500 text-red-800'
              : notification.type === 'warning'
              ? 'bg-yellow-50 border-yellow-500 text-yellow-800'
              : 'bg-blue-50 border-blue-500 text-blue-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{notification.message}</p>
            <button
              onClick={() => removeNotification(notification.id)}
              className="ml-3 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// Main App Component
const AppContent = () => {
  const { currentView } = useApp();

  const renderCurrentView = () => {
    switch (currentView) {
      case 'ordering':
        return <OrderingFlow />;
      case 'returns':
        return <ReturnFlow />;
      case 'inventory-demo':
        return <InventoryDemo />;
      case 'home':
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="App">
      {renderCurrentView()}
      <NotificationContainer />
    </div>
  );
};

// Root App Component with Provider
const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
