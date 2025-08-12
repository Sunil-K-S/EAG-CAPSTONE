// aiService.js - Service layer for connecting React UI to Python Agentic AI

const API_BASE_URL = 'http://localhost:8000';

class AIService {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.isConnected = false;
    }

    // Check connection to the AI API
    async checkConnection() {
        try {
            console.log('🔍 aiService: Checking connection to:', `${this.baseURL}/health`);
            const response = await fetch(`${this.baseURL}/health`);
            console.log('🔍 aiService: Health response status:', response.status);
            console.log('🔍 aiService: Health response headers:', response.headers);
            
            if (response.ok) {
                const data = await response.json();
                console.log('🔍 aiService: Health response data:', data);
                this.isConnected = true;
                return { connected: true, status: 'healthy', data: data };
            } else {
                console.warn('🔍 aiService: Health response not OK:', response.status, response.statusText);
                this.isConnected = false;
                return { connected: false, status: `HTTP ${response.status}`, data: null };
            }
        } catch (error) {
            console.warn('🔍 aiService: Connection error:', error.message);
            this.isConnected = false;
            return { connected: false, status: 'error', error: error.message };
        }
    }

    // Get AI system status
    async getAIStatus() {
        try {
            console.log('🔍 aiService: Getting AI status from:', `${this.baseURL}/api/status`);
            const response = await fetch(`${this.baseURL}/api/status`);
            console.log('🔍 aiService: Status response status:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('🔍 aiService: Status response data:', data);
                return data;
            } else {
                console.warn('🔍 aiService: Status response not OK:', response.status, response.statusText);
                return { initialized: false, status: `HTTP ${response.status}` };
            }
        } catch (error) {
            console.error('🔍 aiService: Error getting AI status:', error);
            return { initialized: false, status: 'error', error: error.message };
        }
    }

    // Process ordering request with AI
    async processOrderingRequest(userQuery, context = {}) {
        try {
            const response = await fetch(`${this.baseURL}/api/ordering`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_query: userQuery,
                    context: context
                })
            });

            if (response.ok) {
                const data = await response.json();
                return {
                    success: true,
                    data: data.results,
                    agentLogs: data.results?.agent_logs || []
                };
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to process ordering request');
            }
        } catch (error) {
            console.error('Error processing ordering request:', error);
            return {
                success: false,
                error: error.message,
                // Fallback to mock data if AI is not available
                data: this.getMockOrderingResponse(userQuery),
                agentLogs: this.getMockAgentLogs('ordering')
            };
        }
    }

    // Process return request with AI
    async processReturnRequest(userQuery, orderInfo = {}, images = []) {
        try {
            const response = await fetch(`${this.baseURL}/api/returns`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_query: userQuery,
                    order_info: orderInfo,
                    images: images
                })
            });

            if (response.ok) {
                const data = await response.json();
                return {
                    success: true,
                    data: data.results,
                    agentLogs: data.results?.agent_logs || []
                };
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to process return request');
            }
        } catch (error) {
            console.error('Error processing return request:', error);
            return {
                success: false,
                error: error.message,
                // Fallback to mock data if AI is not available
                data: this.getMockReturnResponse(userQuery, orderInfo),
                agentLogs: this.getMockAgentLogs('return')
            };
        }
    }

    // Mock responses for fallback when AI is not available
    getMockOrderingResponse(userQuery) {
        // Enhanced mock response that simulates AI processing
        const mockProducts = [
            {
                id: 1,
                name: "Birthday Party Decorations Set",
                price: 29.99,
                image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400",
                category: "Party Supplies",
                stock: 15,
                rating: 4.7,
                relevance: "Perfect for birthday parties",
                ai_reasoning: "Based on your request for birthday party items, this decoration set provides a complete solution with balloons, banners, and tableware."
            },
            {
                id: 2,
                name: "Personalized Birthday Cake Topper",
                price: 12.99,
                image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400",
                category: "Party Supplies",
                stock: 8,
                rating: 4.9,
                relevance: "Essential birthday party item",
                ai_reasoning: "A personalized cake topper adds a special touch to make the birthday celebration memorable."
            },
            {
                id: 3,
                name: "Party Games Collection",
                price: 19.99,
                image: "https://images.unsplash.com/photo-1511882150382-421056c89033?w=400",
                category: "Toys & Games",
                stock: 12,
                rating: 4.6,
                relevance: "Entertainment for party guests",
                ai_reasoning: "Party games ensure all guests are engaged and having fun during the celebration."
            }
        ];

        return {
            products: mockProducts,
            suggestions: [
                "Consider adding disposable plates and cups for easy cleanup",
                "Don't forget candles for the birthday cake",
                "Party favors for guests would make the event special"
            ],
            clarifications: [
                "How many guests are you expecting?",
                "Do you prefer a specific color theme?",
                "Would you like eco-friendly options?"
            ],
            total_estimate: 62.97,
            ai_analysis: {
                intent: "Birthday party planning",
                confidence: 0.95,
                reasoning: "User clearly stated need for birthday party items for a 10-year-old girl"
            }
        };
    }

    getMockReturnResponse(userQuery, orderInfo) {
        return {
            eligibility: "eligible",
            return_options: [
                {
                    type: "refund",
                    description: "Full refund to original payment method",
                    timeline: "5-7 business days",
                    requirements: "Item must be in original condition"
                },
                {
                    type: "exchange",
                    description: "Exchange for different size or color",
                    timeline: "3-5 business days",
                    requirements: "Item must be unworn with tags attached"
                }
            ],
            policy_info: {
                return_window: "30 days from delivery",
                condition_requirements: "Must be unworn and unwashed",
                return_shipping: "Free return shipping provided"
            },
            alternative_products: [
                {
                    id: 101,
                    name: "Red Sneakers (Alternative)",
                    price: 89.99,
                    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400",
                    reason: "Similar style, different color"
                }
            ],
            timeline: "3-5 business days for processing",
            ai_analysis: {
                intent: "Product return request",
                confidence: 0.92,
                reasoning: "User wants to return specific item with clear order context"
            }
        };
    }

    getMockAgentLogs(workflowType) {
        const baseLogs = [
            {
                id: 1,
                agent: "Intent Analyzer",
                message: "Analyzing user request...",
                status: "completed",
                timestamp: new Date().toISOString(),
                details: "Identified user intent and extracted key information"
            },
            {
                id: 2,
                agent: "Product Retriever",
                message: "Searching for relevant products...",
                status: "completed",
                timestamp: new Date().toISOString(),
                details: "Found matching products based on user criteria"
            },
            {
                id: 3,
                agent: "Relevance Scorer",
                message: "Scoring product relevance...",
                status: "completed",
                timestamp: new Date().toISOString(),
                details: "Ranked products by relevance to user needs"
            }
        ];

        if (workflowType === 'ordering') {
            baseLogs.push({
                id: 4,
                agent: "Suggestion Engine",
                message: "Generating personalized suggestions...",
                status: "completed",
                timestamp: new Date().toISOString(),
                details: "Created tailored recommendations for birthday party"
            });
        } else if (workflowType === 'return') {
            baseLogs.push({
                id: 4,
                agent: "Return Processor",
                message: "Validating return eligibility...",
                status: "completed",
                timestamp: new Date().toISOString(),
                details: "Confirmed return eligibility based on order details"
            });
        }

        return baseLogs;
    }

    // Test the AI API connection
    async testConnection() {
        try {
            const response = await fetch(`${this.baseURL}/api/test`);
            if (response.ok) {
                const data = await response.json();
                console.log('AI API Test Response:', data);
                return data;
            }
        } catch (error) {
            console.error('AI API test failed:', error);
            return { error: error.message };
        }
    }

    // Get connection status
    getConnectionStatus() {
        return {
            connected: this.isConnected,
            baseURL: this.baseURL,
            timestamp: new Date().toISOString()
        };
    }
}

// Create and export a singleton instance
const aiService = new AIService();

export default aiService;
