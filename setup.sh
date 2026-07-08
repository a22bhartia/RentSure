#!/bin/bash

echo "Setting up RentSure - Broker-Free Rental Platform"
echo "=================================================="

if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "Node.js $(node -v) detected"

echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

echo "Dependencies installed successfully"

if [ ! -f .env.local ]; then
    echo "Creating environment file..."
    cp .env.example .env.local
    echo "Environment file created (.env.local)"
    echo "Please update .env.local with your configuration"
else
    echo "Environment file already exists"
fi

echo "Setting up database..."
npm run db:push

if [ $? -ne 0 ]; then
    echo "Failed to set up database"
    exit 1
fi

echo "Database set up successfully"

echo "Generating Prisma client..."
npm run db:generate

if [ $? -ne 0 ]; then
    echo "Failed to generate Prisma client"
    exit 1
fi

echo "Prisma client generated successfully"
echo ""
echo "Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your configuration"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "For more information, see README.md"

