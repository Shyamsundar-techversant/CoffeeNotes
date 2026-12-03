import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import DrinkDetail from '../src/modules/DrinkDetail';

const mockSetOptions = jest.fn();
let mockRouteParams: { drinkId: string } | undefined;

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ setOptions: mockSetOptions }),
  useRoute: () => ({ params: mockRouteParams }),
}));

beforeEach(() => {
  mockSetOptions.mockClear();
  mockRouteParams = undefined;
});

test('renders an unavailable state when route params are missing', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<DrinkDetail />);
  });

  expect(renderer!.toJSON()).toBeTruthy();
});

test('sets the header and content from the drink id', () => {
  mockRouteParams = { drinkId: '2' };
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<DrinkDetail />);
  });

  expect(mockSetOptions).toHaveBeenCalledWith({ title: 'Cappuccino' });
  expect(
    renderer!.root.findAll(node => node.props.children === 'Cappuccino'),
  ).not.toHaveLength(0);
});
