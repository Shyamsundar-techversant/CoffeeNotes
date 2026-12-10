/* global jest */
jest.mock('@react-navigation/drawer', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Navigator = ({ children }) => React.createElement(View, null, children);
  const Screen = ({ component: Component }) => React.createElement(Component);

  return {
    createDrawerNavigator: () => ({ Navigator, Screen }),
    DrawerContentScrollView: ({ children }) => React.createElement(View, null, children),
    DrawerItemList: () => null,
  };
});
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-mmkv', () => {
  const values = new Map();
  return {
    createMMKV: () => ({
      getString: key => values.get(key),
      remove: key => values.delete(key),
      set: (key, value) => values.set(key, value),
    }),
  };
});
jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
  setGenericPassword: jest.fn().mockResolvedValue(true),
}));
jest.mock('@shopify/flash-list', () => {
  const { FlatList } = require('react-native');
  return { FlashList: FlatList };
});
