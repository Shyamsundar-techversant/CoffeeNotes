import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import StaticVariables from '../src/preference/StaticVariables';
import Home from '../src/modules/Home';

const mockNavigation = { navigate: jest.fn() };

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

beforeEach(() => {
  mockNavigation.navigate.mockClear();
});

test('navigates to the coffee menu and notes screens', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<Home />);
  });
  const buttons = renderer!.root.findAll(
    node => typeof node.props.onPress === 'function',
  );

  buttons[0].props.onPress();
  buttons[1].props.onPress();
  buttons[2].props.onPress();

  expect(mockNavigation.navigate).toHaveBeenNthCalledWith(1, StaticVariables.PAGE_COFFEE_MENU);
  expect(mockNavigation.navigate).toHaveBeenNthCalledWith(2, StaticVariables.PAGE_NOTES);
  expect(mockNavigation.navigate).toHaveBeenNthCalledWith(3, StaticVariables.PAGE_FOOD_MENU);
});
