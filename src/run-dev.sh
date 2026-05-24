#!/bin/bash

# UPSTREAM - Development Runner
# Runs both frontend and backend concurrently

set -e

echo "🚀 Starting UPSTREAM Development Environment..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down..."
    kill 0
    exit
}

trap cleanup INT TERM

# Check if Go is installed
if ! command -v go &> /dev/null; then
    echo "❌ Go is not installed. Please install Go 1.21+ from https://go.dev/dl/"
    exit 1
fi

# Check if Node is installed
if ! command -v npm &> /dev/null; then
    echo "❌ Node.js/npm is not installed. Please install from https://nodejs.org/"
    exit 1
fi

# Install backend dependencies
echo "${BLUE}📦 Installing backend dependencies...${NC}"
cd backend
go mod download
cd ..

# Install frontend dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "${BLUE}📦 Installing frontend dependencies...${NC}"
    npm install
fi

echo ""
echo "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Start backend
echo "${BLUE}🔧 Starting backend on http://localhost:8080...${NC}"
cd backend
go run cmd/server/main.go &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 2

# Start frontend
echo "${BLUE}🎨 Starting frontend on http://localhost:5173...${NC}"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "${GREEN}✅ UPSTREAM is running!${NC}"
echo ""
echo "📡 Backend:  http://localhost:8080"
echo "🎨 Frontend: http://localhost:5173"
echo "🗄️  Database: ./backend/chat.db"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for both processes
wait
