import type { NavigatorScreenParams } from '@react-navigation/native';
import StaticVariables from '../../preference/StaticVariables';

export type MainTabParamList = {
  [StaticVariables.PAGE_HOME]: undefined;
  [StaticVariables.PAGE_OFFERS]: undefined;
  [StaticVariables.PAGE_PROFILE]: undefined;
};

export type DrawerParamList = {
  [StaticVariables.PAGE_MAIN_TABS]: NavigatorScreenParams<MainTabParamList>;
  [StaticVariables.PAGE_ABOUT]: undefined;
  [StaticVariables.PAGE_CONTACT]: undefined;
};

export type RootStackParamList = {
  [StaticVariables.PAGE_LOGIN]: undefined;
  [StaticVariables.PAGE_DRAWER]: NavigatorScreenParams<DrawerParamList>;
  [StaticVariables.PAGE_COFFEE_MENU]: undefined;
  [StaticVariables.PAGE_NOTES]: undefined;
  [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
  [StaticVariables.PAGE_FOOD_MENU]: undefined;
  [StaticVariables.PAGE_RECIPE_DETAIL]: { recipeId: number };
};
