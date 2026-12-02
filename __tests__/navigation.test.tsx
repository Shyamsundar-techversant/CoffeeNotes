import StaticVariables from '../src/preference/StaticVariables';
import { drinks } from '../src/models/data/drinks';

test('defines the four app routes and four coffee drinks', () => {
  expect(Object.values(StaticVariables)).toEqual([
    'Home',
    'Notes',
    'CoffeeMenu',
    'DrinkDetail',
  ]);
  expect(drinks).toHaveLength(4);
  expect(drinks.map(drink => drink.id)).toEqual(['1', '2', '3', '4']);
});
