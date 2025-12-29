import AsyncStorage from '@react-native-async-storage/async-storage';

const SIWA_KEY = '@siwa_auth_params';

type SiwaParams = {
  isAppleSignup: boolean;
  firstName: string;
  lastName: string;
};

export const storeSiwaData = async (data: SiwaParams): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(SIWA_KEY, jsonValue);
  } catch (e) {
    console.error('Error storing SiwA data:', e);
  }
};

export const getSiwaData = async (): Promise<SiwaParams | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(SIWA_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Error reading SiwA data:', e);
    return null;
  }
};

export const removeSiwaData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(SIWA_KEY);
  } catch (e) {
    console.error('Error removing SiwA data:', e);
  }
};