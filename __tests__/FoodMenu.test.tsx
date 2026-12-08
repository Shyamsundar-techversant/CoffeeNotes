import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import useRecipes from '../src/modules/FoodMenu/hooks/useRecipes';
import RecipeRow from '../src/modules/FoodMenu/components/RecipeRow';

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

jest.mock('../src/services/Api', () => {
  const getRecipes = jest.fn();
  const addRecipe = jest.fn();

  return {
    getRecipes,
    addRecipe,
    getApiErrorStatus: jest.fn(),
    __mockGetRecipes: getRecipes,
    __mockAddRecipe: addRecipe,
  };
});

const apiMock = jest.requireMock('../src/services/Api') as {
  __mockGetRecipes: jest.Mock;
  __mockAddRecipe: jest.Mock;
};
const mockGetRecipes = apiMock.__mockGetRecipes;
const mockAddRecipe = apiMock.__mockAddRecipe;

const recipe = {
  id: 1,
  name: 'Pizza',
  image: 'https://example.com/pizza.webp',
  cuisine: 'Italian',
  rating: 4.6,
};

let current: ReturnType<typeof useRecipes>;

function RecipesHarness() {
  current = useRecipes();
  return null;
}

beforeEach(() => {
  mockGetRecipes.mockReset();
  mockAddRecipe.mockReset();
});

test('loads recipes and prepends an added dish without reloading', async () => {
  mockGetRecipes.mockResolvedValue({ recipes: [recipe], total: 1, skip: 0, limit: 10 });
  mockAddRecipe.mockResolvedValue({ id: 51, name: 'Soup', cuisine: 'Italian' });

  ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<RecipesHarness />);
  });
  await ReactTestRenderer.act(async () => undefined);

  expect(current.recipes).toEqual([recipe]);

  await ReactTestRenderer.act(async () => {
    await current.addDish(' Soup ', 'Italian');
  });

  expect(mockAddRecipe).toHaveBeenCalledWith('Soup', 'Italian');
  expect(mockGetRecipes).toHaveBeenCalledTimes(1);
  expect(current.recipes[0]).toEqual({ id: 51, name: 'Soup', cuisine: 'Italian' });
});

test('exposes a friendly load error and reloads successfully', async () => {
  mockGetRecipes.mockRejectedValueOnce(new Error('offline'));

  ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<RecipesHarness />);
  });
  await ReactTestRenderer.act(async () => undefined);

  expect(current.error).toBe('We could not load the dishes. Please try again.');

  mockGetRecipes.mockResolvedValueOnce({ recipes: [], total: 0, skip: 0, limit: 10 });
  await ReactTestRenderer.act(async () => {
    current.reload();
  });
  await ReactTestRenderer.act(async () => undefined);

  expect(current.error).toBe('');
  expect(current.recipes).toEqual([]);
  expect(mockGetRecipes).toHaveBeenCalledTimes(2);
});

test('renders a fallback when a recipe has no image or rating', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <RecipeRow recipe={{ id: 51, name: 'Soup', cuisine: 'Italian' }} onPress={jest.fn()} />,
    );
  });

  const output = JSON.stringify(renderer!.toJSON());
  expect(output).toContain('No photo');
  expect(output).not.toContain('Rating');
});
