#!/bin/bash

# Script to open Kids Food Scanner in iOS Simulator

echo "🚀 Starting Kids Food Scanner for iOS Simulator..."

# Kill any existing Expo processes
pkill -f "expo start" 2>/dev/null

# Set locale to fix CocoaPods issues
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8

# Start Expo and automatically open in iOS
echo "📱 Opening iOS Simulator..."
npx expo start --ios --clear

echo "✅ Done! The app should open in iOS Simulator."
echo "If you see version mismatch warnings, that's normal for testing."
