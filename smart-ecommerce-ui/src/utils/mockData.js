// Enhanced Mock data for the e-commerce application with intelligent inventory system

export const mockProducts = [
  // Birthday Party & Celebration Items
  {
    id: "prod_001",
    name: "Birthday Balloon Set - 24 Count",
    price: 15.99,
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=300",
    category: "party_supplies",
    subcategory: "balloons",
    tags: ["birthday", "celebration", "decorations", "party", "balloons", "colorful"],
    stock: 50,
    rating: 4.5,
    description: "Colorful latex balloons perfect for birthday celebrations. Includes 24 balloons in assorted colors.",
    attributes: {
      colors: ["red", "blue", "yellow", "pink", "purple", "orange"],
      quantity: 24,
      material: "latex",
      inflation: "helium-ready",
      size: "12 inch"
    },
    relatedCategories: ["party_decorations", "celebration_supplies"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  {
    id: "prod_002",
    name: "Birthday Banner - Happy Birthday",
    price: 8.99,
    image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300",
    category: "party_supplies",
    subcategory: "banners",
    tags: ["birthday", "banner", "decoration", "celebration", "party", "wall_decor"],
    stock: 35,
    rating: 4.3,
    description: "Festive birthday banner with bright colors. Easy to hang and reusable.",
    attributes: {
      material: "vinyl",
      length: "6 feet",
      colors: ["multi-color"],
      theme: "birthday",
      reusable: true
    },
    relatedCategories: ["party_decorations", "wall_decor"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  {
    id: "prod_003",
    name: "Party Tableware Set - 16 Pieces",
    price: 12.99,
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300",
    category: "party_supplies",
    subcategory: "tableware",
    tags: ["birthday", "party", "tableware", "plates", "cups", "utensils", "disposable"],
    stock: 25,
    rating: 4.1,
    description: "Complete tableware set including plates, cups, napkins, and utensils for 8 guests.",
    attributes: {
      pieces: 16,
      material: "disposable",
      theme: "birthday",
      colors: ["assorted"],
      guestCount: 8
    },
    relatedCategories: ["party_decorations", "tableware"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  {
    id: "prod_004",
    name: "Birthday Cake Candles - 24 Count",
    price: 4.99,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300",
    category: "party_supplies",
    subcategory: "candles",
    tags: ["birthday", "candles", "cake", "celebration", "party", "tradition"],
    stock: 100,
    rating: 4.7,
    description: "Traditional birthday candles. Easy to light and extinguish. Perfect for birthday cakes.",
    attributes: {
      count: 24,
      material: "wax",
      colors: ["assorted"],
      burnTime: "2-3 minutes",
      size: "standard"
    },
    relatedCategories: ["party_decorations", "baking_supplies"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  {
    id: "prod_005",
    name: "Party Favor Bags - 12 Count",
    price: 9.99,
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300",
    category: "party_supplies",
    subcategory: "favors",
    tags: ["birthday", "party", "favors", "goodie_bags", "celebration", "guests"],
    stock: 30,
    rating: 4.2,
    description: "Colorful party favor bags for guests. Perfect for small gifts and treats.",
    attributes: {
      count: 12,
      material: "paper",
      colors: ["assorted"],
      size: "medium",
      theme: "birthday"
    },
    relatedCategories: ["party_decorations", "gifts"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  {
    id: "prod_006",
    name: "Birthday Party Hat Set - 8 Count",
    price: 6.99,
    image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=300",
    category: "party_supplies",
    subcategory: "hats",
    tags: ["birthday", "party", "hats", "celebration", "costume", "fun"],
    stock: 40,
    rating: 4.0,
    description: "Fun birthday party hats for guests. One-size-fits-all design with elastic band.",
    attributes: {
      count: 8,
      material: "cardboard",
      colors: ["assorted"],
      size: "one_size",
      theme: "birthday"
    },
    relatedCategories: ["party_decorations", "costumes"],
    seasonal: ["all_year"],
    ageGroup: ["kids", "adults", "family"]
  },
  // Electronics (existing)
  {
    id: "prod_007",
    name: "Bluetooth Wireless Headphones",
    price: 79.99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300",
    category: "electronics",
    subcategory: "audio",
    tags: ["headphones", "bluetooth", "wireless", "audio", "music", "noise_cancellation"],
    stock: 25,
    rating: 4.5,
    description: "High-quality wireless headphones with noise cancellation",
    attributes: {
      connectivity: "bluetooth_5.0",
      batteryLife: "20 hours",
      noiseCancellation: true,
      colors: ["black", "white", "blue"]
    },
    relatedCategories: ["audio_equipment", "mobile_accessories"],
    seasonal: ["all_year"],
    ageGroup: ["teens", "adults"]
  },
  // Clothing (existing)
  {
    id: "prod_008",
    name: "Organic Cotton T-Shirt",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300",
    category: "clothing",
    subcategory: "tops",
    tags: ["t-shirt", "cotton", "organic", "casual", "comfortable", "sustainable"],
    stock: 50,
    rating: 4.2,
    description: "Comfortable organic cotton t-shirt in various colors",
    attributes: {
      material: "100% organic cotton",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["white", "black", "navy", "gray"],
      fit: "regular"
    },
    relatedCategories: ["casual_wear", "sustainable_fashion"],
    seasonal: ["spring", "summer", "fall"],
    ageGroup: ["teens", "adults"]
  }
];

// Enhanced search and categorization functions
export const searchProductsByQuery = (query) => {
  const searchTerms = query.toLowerCase().split(' ');
  
  return mockProducts.filter(product => {
    // Check if any search term matches product attributes
    const matchesName = product.name.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = product.category.toLowerCase().includes(query.toLowerCase());
    const matchesSubcategory = product.subcategory.toLowerCase().includes(query.toLowerCase());
    const matchesTags = product.tags.some(tag => 
      searchTerms.some(term => tag.toLowerCase().includes(term))
    );
    const matchesDescription = product.description.toLowerCase().includes(query.toLowerCase());
    
    return matchesName || matchesCategory || matchesSubcategory || matchesTags || matchesDescription;
  });
};

export const getProductsByCategory = (category) => {
  return mockProducts.filter(product => 
    product.category === category || product.subcategory === category
  );
};

export const getProductsByTags = (tags) => {
  const tagArray = Array.isArray(tags) ? tags : [tags];
  return mockProducts.filter(product => 
    tagArray.some(tag => product.tags.includes(tag))
  );
};

export const getRelatedProducts = (productId) => {
  const product = mockProducts.find(p => p.id === productId);
  if (!product) return [];
  
  return mockProducts.filter(p => 
    p.id !== productId && (
      p.category === product.category ||
      p.subcategory === product.subcategory ||
      p.relatedCategories.some(cat => 
        product.relatedCategories.includes(cat)
      )
    )
  ).slice(0, 4); // Return max 4 related products
};

// Enhanced mock orders with better structure
export const mockOrders = [
  {
    id: "ORD-001",
    date: "2024-01-15",
    status: "delivered",
    total: 159.98,
    items: [
      { ...mockProducts[0], quantity: 1 },
      { ...mockProducts[1], quantity: 2 }
    ],
    returnEligible: true,
    returnWindow: "30 days",
    shippingAddress: "123 Main St, City, State 12345",
    trackingNumber: "TRK123456789"
  },
  {
    id: "ORD-002",
    date: "2024-01-10",
    status: "delivered",
    total: 89.99,
    items: [
      { ...mockProducts[6], quantity: 1 }
    ],
    returnEligible: true,
    returnWindow: "15 days",
    shippingAddress: "456 Oak Ave, City, State 12345",
    trackingNumber: "TRK987654321"
  },
  {
    id: "ORD-003",
    date: "2024-01-05",
    status: "delivered",
    total: 124.97,
    items: [
      { ...mockProducts[2], quantity: 1 },
      { ...mockProducts[4], quantity: 2 }
    ],
    returnEligible: false,
    returnWindow: "expired",
    shippingAddress: "789 Pine Rd, City, State 12345",
    trackingNumber: "TRK456789123"
  }
];

// Enhanced RAG suggestions with better context
export const mockRAGSuggestions = [
  {
    id: 1,
    title: "Customers who returned this also bought:",
    suggestions: [
      { ...mockProducts[0], reason: "Better sound quality", relevance: 0.9 },
      { ...mockProducts[3], reason: "Complementary for relaxation", relevance: 0.8 }
    ]
  },
  {
    id: 2,
    title: "Similar items you might like:",
    suggestions: [
      { ...mockProducts[1], reason: "Same category, higher rating", relevance: 0.85 },
      { ...mockProducts[4], reason: "Frequently bought together", relevance: 0.9 }
    ]
  },
  {
    id: 3,
    title: "Complete your birthday party setup:",
    suggestions: [
      { ...mockProducts[2], reason: "Perfect for serving guests", relevance: 0.95 },
      { ...mockProducts[5], reason: "Adds fun to celebrations", relevance: 0.9 }
    ]
  }
];

// Enhanced clarification questions with context awareness
export const mockClarificationQuestions = [
  {
    id: 1,
    question: "What's your budget range for this purchase?",
    type: "dropdown",
    options: ["Under $50", "$50-$100", "$100-$200", "Above $200"],
    context: "budget_constraint"
  },
  {
    id: 2,
    question: "Do you prefer a specific brand?",
    type: "text",
    context: "brand_preference"
  },
  {
    id: 3,
    question: "Is this for personal use or as a gift?",
    type: "radio",
    options: ["Personal use", "Gift"],
    context: "purpose"
  },
  {
    id: 4,
    question: "When do you need this delivered?",
    type: "dropdown",
    options: ["ASAP", "Within a week", "Within 2 weeks", "No rush"],
    context: "urgency"
  },
  {
    id: 5,
    question: "How many guests are you planning for?",
    type: "dropdown",
    options: ["1-5", "6-10", "11-20", "20+"],
    context: "party_size",
    relevantFor: ["party_supplies", "tableware", "decorations"]
  },
  {
    id: 6,
    question: "What age group is this party for?",
    type: "radio",
    options: ["Kids (0-12)", "Teens (13-19)", "Adults (20+)", "Mixed ages"],
    context: "age_group",
    relevantFor: ["party_supplies", "decorations", "favors"]
  }
];

// Enhanced return reasons with categories
export const mockReturnReasons = [
  {
    reason: "Item doesn't match description",
    category: "product_mismatch",
    priority: "high"
  },
  {
    reason: "Wrong size/color ordered",
    category: "order_error",
    priority: "medium"
  },
  {
    reason: "Damaged during shipping",
    category: "shipping_damage",
    priority: "high"
  },
  {
    reason: "Quality not as expected",
    category: "quality_issue",
    priority: "medium"
  },
  {
    reason: "Changed my mind",
    category: "customer_preference",
    priority: "low"
  },
  {
    reason: "Found better price elsewhere",
    category: "pricing",
    priority: "low"
  },
  {
    reason: "Received wrong item",
    category: "order_error",
    priority: "high"
  }
];

// Enhanced agent logs with better context
export const mockAgentLogs = [
  {
    id: 1,
    timestamp: new Date().toISOString(),
    agent: "Intent Analyzer",
    message: "Analyzing user request: 'I need items for birthday party'",
    status: "processing",
    context: {
      userIntent: "birthday_party_planning",
      confidence: 0.95,
      extractedEntities: ["birthday", "party", "items"]
    }
  },
  {
    id: 2,
    timestamp: new Date().toISOString(),
    agent: "Product Retriever",
    message: "Found 6 relevant products across party_supplies category",
    status: "completed",
    context: {
      category: "party_supplies",
      productCount: 6,
      searchQuery: "birthday party",
      relevanceScore: 0.92
    }
  },
  {
    id: 3,
    timestamp: new Date().toISOString(),
    agent: "Availability Checker",
    message: "Checking stock levels for selected items...",
    status: "processing",
    context: {
      itemsToCheck: ["prod_001", "prod_002", "prod_003"],
      stockStatus: "verifying"
    }
  },
  {
    id: 4,
    timestamp: new Date().toISOString(),
    agent: "Recommendation Engine",
    message: "Generating personalized suggestions based on party size and budget",
    status: "completed",
    context: {
      recommendationType: "cross_sell",
      suggestedItems: 3,
      userPreferences: "budget_conscious"
    }
  }
];

// Enhanced user profile with better preferences
export const mockUser = {
  id: 1,
  name: "John Doe",
  email: "john.doe@example.com",
  isLoggedIn: false,
  preferences: {
    categories: ["party_supplies", "electronics", "clothing"],
    priceRange: "$50-$200",
    brands: ["Party City", "Amazon Basics", "Premium Party"],
    partySize: "6-10 guests",
    ageGroup: "mixed_ages",
    seasonalPreferences: ["all_year"],
    sustainability: "moderate"
  },
  orderHistory: mockOrders,
  returnHistory: [],
  wishlist: []
};

// New: Inventory management functions
export const getInventorySummary = () => {
  const categories = {};
  let totalProducts = 0;
  let lowStockItems = 0;
  
  mockProducts.forEach(product => {
    if (!categories[product.category]) {
      categories[product.category] = {
        count: 0,
        totalValue: 0,
        lowStock: 0
      };
    }
    
    categories[product.category].count++;
    categories[product.category].totalValue += product.price * product.stock;
    totalProducts++;
    
    if (product.stock < 10) {
      categories[product.category].lowStock++;
      lowStockItems++;
    }
  });
  
  return {
    totalProducts,
    totalCategories: Object.keys(categories).length,
    lowStockItems,
    categories
  };
};

export const getLowStockAlerts = () => {
  return mockProducts.filter(product => product.stock < 10).map(product => ({
    productId: product.id,
    productName: product.name,
    currentStock: product.stock,
    category: product.category,
    urgency: product.stock < 5 ? "critical" : "warning"
  }));
};

