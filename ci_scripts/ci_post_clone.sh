#!/bin/sh
set -e

echo "📦 Installing dependencies..."
npm ci

echo "🏗 Building web app..."
npm run build

echo "📱 Syncing to iOS..."
npx cap sync ios
