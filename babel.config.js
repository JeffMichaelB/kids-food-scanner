// Ensure EXPO_ROUTER_APP_ROOT is set before Babel processes files
if (!process.env.EXPO_ROUTER_APP_ROOT) {
  process.env.EXPO_ROUTER_APP_ROOT = './src/app';
}

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          unstable_transformImportMeta: true,
          reactCompiler: false,
        },
      ],
    ],
    plugins: [
      'react-native-reanimated/plugin',
    ],
  };
};
