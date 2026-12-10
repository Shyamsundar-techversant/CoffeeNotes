module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|react-native-drawer-layout|react-native-reanimated|react-native-worklets|@react-native(-community)?|@react-native-vector-icons|@react-navigation|@shopify/flash-list)/)',
  ],
};
