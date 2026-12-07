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
