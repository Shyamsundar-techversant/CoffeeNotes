import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import StaticVariables from '../src/preference/StaticVariables';
import CoffeeMenu from '../src/modules/CoffeeMenu';
import DrinkRow from '../src/modules/CoffeeMenu/components/DrinkRow';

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

test('passes only the drink id when a menu row is pressed', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<CoffeeMenu />);
  });
  const firstRow = renderer!.root.findAllByType(DrinkRow)[0];

  firstRow.props.onPress();

  expect(mockNavigation.navigate).toHaveBeenCalledWith(
    StaticVariables.PAGE_DRINK_DETAIL,
    { drinkId: '1' },
  );
});
