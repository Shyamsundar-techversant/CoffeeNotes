import fs from 'node:fs';
import path from 'node:path';
import StaticVariables from '../src/preference/StaticVariables';
import { drinks } from '../src/models/data/drinks';

test('defines the tab routes, home stack routes, and four coffee drinks', () => {
  expect(Object.values(StaticVariables)).toEqual([
    'HomeTab',
    'Offers',
    'Profile',
    'Home',
    'Notes',
    'CoffeeMenu',
    'DrinkDetail',
  ]);
  expect(drinks).toHaveLength(4);
  expect(drinks.map(drink => drink.id)).toEqual(['1', '2', '3', '4']);
});

test('provides image assets for the bottom tab icons', () => {
  expect(fs.existsSync(path.resolve(__dirname, '../assets/home.png'))).toBe(true);
  expect(fs.existsSync(path.resolve(__dirname, '../assets/offers.png'))).toBe(true);
  expect(fs.existsSync(path.resolve(__dirname, '../assets/profile.png'))).toBe(true);
});
