import React, { createContext, useContext, useReducer } from 'react';
import { mockUser, mockAgentLogs } from '../utils/mockData';

// Initial state
const initialState = {
  user: mockUser,
  currentView: 'home', // 'home', 'ordering', 'returns'
  cart: [],
  selectedProducts: [],
  agentLogs: [],
  currentQuestion: null,
  orderHistory: [],
  returnRequest: null,
  isProcessing: false,
  notifications: []
};

// Action types
const ActionTypes = {
  LOGIN_USER: 'LOGIN_USER',
  LOGOUT_USER: 'LOGOUT_USER',
  SET_VIEW: 'SET_VIEW',
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  UPDATE_CART_QUANTITY: 'UPDATE_CART_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  SELECT_PRODUCT: 'SELECT_PRODUCT',
  DESELECT_PRODUCT: 'DESELECT_PRODUCT',
  ADD_AGENT_LOG: 'ADD_AGENT_LOG',
  CLEAR_AGENT_LOGS: 'CLEAR_AGENT_LOGS',
  SET_CURRENT_QUESTION: 'SET_CURRENT_QUESTION',
  SET_PROCESSING: 'SET_PROCESSING',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_RETURN_REQUEST: 'SET_RETURN_REQUEST',
  PLACE_ORDER: 'PLACE_ORDER'
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.LOGIN_USER:
      return {
        ...state,
        user: { ...state.user, isLoggedIn: true, ...action.payload }
      };
    
    case ActionTypes.LOGOUT_USER:
      return {
        ...state,
        user: { ...mockUser, isLoggedIn: false },
        cart: [],
        selectedProducts: [],
        agentLogs: [],
        currentView: 'home'
      };
    
    case ActionTypes.SET_VIEW:
      return {
        ...state,
        currentView: action.payload
      };
    
    case ActionTypes.ADD_TO_CART:
      const existingItem = state.cart.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + (action.payload.quantity || 1) }
              : item
          )
        };
      } else {
        return {
          ...state,
          cart: [...state.cart, { ...action.payload, quantity: action.payload.quantity || 1 }]
        };
      }
    
    case ActionTypes.REMOVE_FROM_CART:
      return {
        ...state,
        cart: state.cart.filter(item => item.id !== action.payload)
      };
    
    case ActionTypes.UPDATE_CART_QUANTITY:
      return {
        ...state,
        cart: state.cart.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ).filter(item => item.quantity > 0)
      };
    
    case ActionTypes.CLEAR_CART:
      return {
        ...state,
        cart: []
      };
    
    case ActionTypes.SELECT_PRODUCT:
      return {
        ...state,
        selectedProducts: [...state.selectedProducts, action.payload]
      };
    
    case ActionTypes.DESELECT_PRODUCT:
      return {
        ...state,
        selectedProducts: state.selectedProducts.filter(product => product.id !== action.payload)
      };
    
    case ActionTypes.ADD_AGENT_LOG:
      return {
        ...state,
        agentLogs: [...state.agentLogs, {
          agent: action.payload?.agent || 'AI Agent',
          message: action.payload?.message || '',
          status: action.payload?.status || 'processing',
          // Preserve backend-provided identifiers and timestamps when available
          id: action.payload?.id ?? Date.now(),
          timestamp: action.payload?.timestamp ?? new Date().toISOString()
        }]
      };
    
    case ActionTypes.CLEAR_AGENT_LOGS:
      return {
        ...state,
        agentLogs: []
      };
    
    case ActionTypes.SET_CURRENT_QUESTION:
      return {
        ...state,
        currentQuestion: action.payload
      };
    
    case ActionTypes.SET_PROCESSING:
      return {
        ...state,
        isProcessing: action.payload
      };
    
    case ActionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, {
          id: Date.now(),
          ...action.payload
        }]
      };
    
    case ActionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(notif => notif.id !== action.payload)
      };
    
    case ActionTypes.SET_RETURN_REQUEST:
      return {
        ...state,
        returnRequest: action.payload
      };
    
    case ActionTypes.PLACE_ORDER:
      const newOrder = {
        id: `ORD-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        status: 'processing',
        items: [...state.cart],
        total: state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };
      return {
        ...state,
        orderHistory: [...state.orderHistory, newOrder],
        cart: []
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Helper functions
  const loginUser = (userData) => {
    dispatch({ type: ActionTypes.LOGIN_USER, payload: userData });
  };

  const logoutUser = () => {
    dispatch({ type: ActionTypes.LOGOUT_USER });
  };

  const setView = (view) => {
    dispatch({ type: ActionTypes.SET_VIEW, payload: view });
  };

  const addToCart = (product, quantity = 1) => {
    dispatch({ type: ActionTypes.ADD_TO_CART, payload: { ...product, quantity } });
    addNotification({ type: 'success', message: `${product.name} added to cart` });
  };

  const removeFromCart = (productId) => {
    dispatch({ type: ActionTypes.REMOVE_FROM_CART, payload: productId });
  };

  const updateCartQuantity = (productId, quantity) => {
    dispatch({ type: ActionTypes.UPDATE_CART_QUANTITY, payload: { id: productId, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: ActionTypes.CLEAR_CART });
  };

  const selectProduct = (product) => {
    dispatch({ type: ActionTypes.SELECT_PRODUCT, payload: product });
  };

  const deselectProduct = (productId) => {
    dispatch({ type: ActionTypes.DESELECT_PRODUCT, payload: productId });
  };

  const addAgentLog = (log) => {
    dispatch({ type: ActionTypes.ADD_AGENT_LOG, payload: log });
  };

  const clearAgentLogs = () => {
    dispatch({ type: ActionTypes.CLEAR_AGENT_LOGS });
  };

  const setCurrentQuestion = (question) => {
    dispatch({ type: ActionTypes.SET_CURRENT_QUESTION, payload: question });
  };

  const setProcessing = (isProcessing) => {
    dispatch({ type: ActionTypes.SET_PROCESSING, payload: isProcessing });
  };

  const addNotification = (notification) => {
    dispatch({ type: ActionTypes.ADD_NOTIFICATION, payload: notification });
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id || Date.now());
    }, 5000);
  };

  const removeNotification = (notificationId) => {
    dispatch({ type: ActionTypes.REMOVE_NOTIFICATION, payload: notificationId });
  };

  const setReturnRequest = (returnData) => {
    dispatch({ type: ActionTypes.SET_RETURN_REQUEST, payload: returnData });
  };

  const placeOrder = () => {
    dispatch({ type: ActionTypes.PLACE_ORDER });
    addNotification({ type: 'success', message: 'Order placed successfully!' });
  };

  // Calculate cart total
  const cartTotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const value = {
    // State
    ...state,
    cartTotal,
    
    // Actions
    loginUser,
    logoutUser,
    setView,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    selectProduct,
    deselectProduct,
    addAgentLog,
    clearAgentLogs,
    setCurrentQuestion,
    setProcessing,
    addNotification,
    removeNotification,
    setReturnRequest,
    placeOrder
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;

