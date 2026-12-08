import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import RecipeDetail from '../src/modules/RecipeDetail';

const mockSetOptions = jest.fn();
let mockRouteParams: { recipeId: number } | undefined;

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ setOptions: mockSetOptions }),
  useRoute: () => ({ params: mockRouteParams }),
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

jest.mock('../src/services/Api', () => {
  const getRecipe = jest.fn();
  const getApiErrorStatus = jest.fn();

  return {
    getRecipe,
    getApiErrorStatus,
    __mockGetRecipe: getRecipe,
    __mockGetApiErrorStatus: getApiErrorStatus,
  };
});

const apiMock = jest.requireMock('../src/services/Api') as {
  __mockGetRecipe: jest.Mock;
  __mockGetApiErrorStatus: jest.Mock;
};
const mockGetRecipe = apiMock.__mockGetRecipe;
const mockGetApiErrorStatus = apiMock.__mockGetApiErrorStatus;

const recipe = {
  id: 1,
  name: 'Classic Margherita Pizza',
  image: 'https://example.com/pizza.webp',
  cuisine: 'Italian',
  rating: 4.6,
  ingredients: ['Pizza dough', 'Tomato sauce'],
  instructions: ['Preheat the oven.', 'Bake the pizza.'],
  prepTimeMinutes: 20,
  cookTimeMinutes: 15,
  servings: 4,
  difficulty: 'Easy',
};

beforeEach(() => {
  mockSetOptions.mockReset();
  mockGetRecipe.mockReset();
  mockGetApiErrorStatus.mockReset();
  mockRouteParams = { recipeId: 1 };
});

test('shows loading while the recipe is being fetched', () => {
  mockGetRecipe.mockReturnValue(new Promise(() => undefined));
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<RecipeDetail />);
  });

  expect(renderer!.root.findByProps({ testID: 'recipeDetailLoading' })).toBeTruthy();
});

test('renders the recipe and sets its header title', async () => {
  mockGetRecipe.mockResolvedValue(recipe);
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<RecipeDetail />);
  });
  await ReactTestRenderer.act(async () => undefined);

  const output = JSON.stringify(renderer!.toJSON());
  expect(output).toContain('Classic Margherita Pizza');
  expect(output).toContain('Tomato sauce');
  expect(
    renderer!.root.findAll(
      node =>
        Array.isArray(node.props.children) &&
        node.props.children.includes('Preheat the oven.'),
    ),
  ).not.toHaveLength(0);
  expect(mockGetRecipe).toHaveBeenCalledWith(1);
  expect(mockSetOptions).toHaveBeenCalledWith({ title: 'Classic Margherita Pizza' });
});

test("shows a specific message for a recipe that isn't on the server", async () => {
  mockGetRecipe.mockRejectedValue(new Error('not found'));
  mockGetApiErrorStatus.mockReturnValue(404);
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<RecipeDetail />);
  });
  await ReactTestRenderer.act(async () => undefined);

  expect(JSON.stringify(renderer!.toJSON())).toContain("This dish isn't on the server");
});

test('shows the normal friendly message for other errors', async () => {
  mockGetRecipe.mockRejectedValue(new Error('offline'));
  mockGetApiErrorStatus.mockReturnValue(undefined);
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<RecipeDetail />);
  });
  await ReactTestRenderer.act(async () => undefined);

  expect(JSON.stringify(renderer!.toJSON())).toContain(
    'We could not load this dish. Please try again.',
  );
});
