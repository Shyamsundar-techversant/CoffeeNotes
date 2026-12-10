import * as Keychain from 'react-native-keychain';
import StaticVariables from '../../preference/StaticVariables';

export const saveToken = async (token: string): Promise<void> => {
  await Keychain.setGenericPassword(StaticVariables.KEYCHAIN_SERVICE, token);
};

export const getToken = async (): Promise<string | null> => {
  const credentials = await Keychain.getGenericPassword();
  return credentials ? credentials.password : null;
};

export const clearToken = async (): Promise<void> => {
  await Keychain.resetGenericPassword();
};
