import StaticVariables from '../../preference/StaticVariables';

export type RootStackParamList = {
  [StaticVariables.PAGE_HOME]: undefined;
  [StaticVariables.PAGE_NOTES]: undefined;
  [StaticVariables.PAGE_COFFEE_MENU]: undefined;
  [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
};
