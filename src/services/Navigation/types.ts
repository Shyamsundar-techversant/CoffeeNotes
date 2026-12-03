import type { NavigatorScreenParams } from '@react-navigation/native';
import StaticVariables from '../../preference/StaticVariables';

export type HomeStackParamList = {
  [StaticVariables.PAGE_HOME]: undefined;
  [StaticVariables.PAGE_NOTES]: undefined;
  [StaticVariables.PAGE_COFFEE_MENU]: undefined;
  [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
};

export type MainTabParamList = {
  [StaticVariables.PAGE_HOME_TAB]: NavigatorScreenParams<HomeStackParamList>;
  [StaticVariables.PAGE_OFFERS]: undefined;
  [StaticVariables.PAGE_PROFILE]: undefined;
};
