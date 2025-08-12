#!/bin/bash

# Quick Start Script for E-commerce Agentic AI System
# This script sets up the Python environment and starts the AI API server

echo "🚀 Quick Start: E-commerce Agentic AI System"
echo "=============================================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.11+ first."
    exit 1
fi

# Check Python version
PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
REQUIRED_VERSION="3.11"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Python $REQUIRED_VERSION+ is required. Current version: $PYTHON_VERSION"
    exit 1
fi

echo "✅ Python $PYTHON_VERSION detected"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi

# Activate virtual environment (use .venv which has the packages)
echo "🔧 Activating virtual environment..."
source .venv/bin/activate

# Upgrade pip
echo "⬆️  Upgrading pip..."
python -m pip install --upgrade pip

# Install requirements
echo "📚 Installing Python dependencies..."
if [ -f "requirements.txt" ]; then
    python -m pip install -r requirements.txt
    echo "✅ Dependencies installed"
else
    echo "❌ requirements.txt not found"
    exit 1
fi

# Check for .env file
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating template..."
    cat > .env << EOF
# AI Model Configuration
OPENAI_API_KEY=your_openai_key_here
GOOGLE_API_KEY=your_google_key_here

# MCP Server Configuration
MCP_SERVER_HOST=localhost
MCP_SERVER_PORT=3001

# Database Configuration (if needed)
DATABASE_URL=sqlite:///ecommerce.db
EOF
    echo "✅ .env template created. Please update with your API keys."
    echo "   You can edit .env file and restart the server later."
fi

# Check if config directory exists
if [ ! -d "config" ]; then
    echo "❌ config directory not found. Please ensure Week-17 files are copied correctly."
    exit 1
fi

# Check if mcp_server_config.yaml exists
if [ ! -f "config/mcp_server_config.yaml" ]; then
    echo "❌ mcp_server_config.yaml not found. Please ensure Week-17 files are copied correctly."
    exit 1
fi

echo ""
echo "🎯 Setup Complete! Starting AI API Server..."
echo ""
echo "📱 React UI can connect to: http://localhost:8000"
echo "🔗 API Documentation: http://localhost:8000/docs"
echo "🏥 Health Check: http://localhost:8000/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the API server
python api_server.py
