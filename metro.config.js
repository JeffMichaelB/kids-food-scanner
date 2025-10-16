const { getDefaultConfig } = require('expo/metro-config');

// Ensure EXPO_ROUTER_APP_ROOT is set
process.env.EXPO_ROUTER_APP_ROOT = process.env.EXPO_ROUTER_APP_ROOT || './src/app';

const config = getDefaultConfig(__dirname);

module.exports = config;
