import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthSession} from '../types/auth-session.type';

export const storeAuthSession = async (session: AuthSession): Promise<void> => {
  try {
    await AsyncStorage.setItem('AuthSession', JSON.stringify(session));
  } catch (error) {
    console.error('Failed to save the access token', error);
  }
};

export const getAuthSession = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('AuthSession');
  } catch (error) {
    console.error('Failed to get the access token', error);
    return null;
  }
};

export const removeAuthSession = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('AuthSession');
    console.log('Access token removed');
  } catch (error) {
    console.error('Failed to remove the access token', error);
  }
};
