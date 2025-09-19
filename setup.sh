#!/bin/bash

echo "🚌 Bus Boarding Sequence Generator - Setup Script"
echo "================================================="

# Backend setup
echo "📦 Setting up backend..."
cd backend
if npm install; then
    echo "✅ Backend dependencies installed successfully"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Frontend setup
echo "🎨 Setting up frontend..."
cd ../frontend
if npm install; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Start MongoDB: mongod"
echo "2. Start backend: cd backend && npm run dev"
echo "3. Start frontend: cd frontend && ng serve"
echo "4. Open http://localhost:4200 in your browser"
echo ""
echo "📚 Check README.md for detailed instructions"