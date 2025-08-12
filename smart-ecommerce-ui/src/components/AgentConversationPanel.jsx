import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

const AgentConversationPanel = ({ className = '' }) => {
  const { agentLogs, isProcessing } = useApp();
  const scrollRef = useRef(null);

  // Auto-scroll to bottom when new logs are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [agentLogs]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'processing':
        return '⏳';
      case 'pending':
        return '⏸️';
      case 'error':
        return '❌';
      default:
        return '🤖';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'processing':
        return 'text-blue-600';
      case 'pending':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className={`bg-white rounded-2xl shadow-soft border border-gray-200 ${className}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            🤖 AI Agent Activity
          </h3>
          {isProcessing && (
            <div className="flex items-center text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              <span className="text-sm">Processing...</span>
            </div>
          )}
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="h-64 overflow-y-auto p-4 space-y-3"
      >
        {agentLogs.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <div className="text-4xl mb-2">🤖</div>
            <p>AI agents will appear here when you start an order or return</p>
          </div>
        ) : (
          agentLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex-shrink-0 text-lg">
                {getStatusIcon(log.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {log.agent}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatTime(log.timestamp)}
                  </p>
                </div>
                
                <p className="text-sm text-gray-700 break-words">
                  {log.message}
                </p>
                
                {log.status && (
                  <div className={`text-xs font-medium mt-1 ${getStatusColor(log.status)}`}>
                    {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {/* Live processing indicator */}
        {isProcessing && (
          <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-xl">
            <div className="flex-shrink-0 text-lg">
              <div className="animate-pulse">🔄</div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900">
                AI Assistant
              </p>
              <p className="text-sm text-blue-700">
                Working on your request...
              </p>
              <div className="flex space-x-1 mt-2">
                <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>{agentLogs.length} activity logs</span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
              <span>Completed</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
              <span>Processing</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
              <span>Pending</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentConversationPanel;

