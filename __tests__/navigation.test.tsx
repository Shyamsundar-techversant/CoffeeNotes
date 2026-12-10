import StaticVariables from '../src/preference/StaticVariables';
import { drinks } from '../src/models/data/drinks';

test('defines the drawer, root stack, tab routes, and four coffee drinks', () => {
  expect([
    StaticVariables.PAGE_DRAWER,
    StaticVariables.PAGE_COFFEE_MENU,
    StaticVariables.PAGE_NOTES,
    StaticVariables.PAGE_DRINK_DETAIL,
    StaticVariables.PAGE_FOOD_MENU,
    StaticVariables.PAGE_RECIPE_DETAIL,
    StaticVariables.PAGE_MAIN_TABS,
    StaticVariables.PAGE_ABOUT,
    StaticVariables.PAGE_CONTACT,
    StaticVariables.PAGE_HOME,
    StaticVariables.PAGE_OFFERS,
    StaticVariables.PAGE_PROFILE,
    StaticVariables.PAGE_LOGIN,
  ]).toEqual([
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
    'Login',
  ]);
  expect(StaticVariables.KEY_NOTES).toBe('notes');
  expect(drinks).toHaveLength(4);
  expect(drinks.map(drink => drink.id)).toEqual(['1', '2', '3', '4']);
});
