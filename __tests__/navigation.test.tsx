import StaticVariables from '../src/preference/StaticVariables';
import { drinks } from '../src/models/data/drinks';

test('defines the drawer, root stack, tab routes, and four coffee drinks', () => {
  expect(Object.values(StaticVariables)).toEqual([
    'Drawer',
    'CoffeeMenu',
    'Notes',
    'DrinkDetail',
    'FoodMenu',
    'RecipeDetail',
    'MainTabs',
    'About',
    'Contact',
    'Home',
    'Offers',
    'Profile',
  ]);
  expect(drinks).toHaveLength(4);
  expect(drinks.map(drink => drink.id)).toEqual(['1', '2', '3', '4']);
});
