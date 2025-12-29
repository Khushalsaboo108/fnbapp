import AsyncStorage from '@react-native-async-storage/async-storage';
import {TFilterSettings} from '../types/filter.type';

export const storeFilterSettings = async (
  filters: TFilterSettings,
): Promise<void> => {
  try {
    await AsyncStorage.setItem('FilterSettings', JSON.stringify(filters));
  } catch (error) {
    console.error('Failed to save filter settings', error);
  }
};

export const getFilterSettings = async (): Promise<
  TFilterSettings | undefined
> => {
  try {
    const storedFilters = await AsyncStorage.getItem('FilterSettings');
    console.log('stored filters', storedFilters);
    return storedFilters ? JSON.parse(storedFilters) : undefined;
  } catch (error) {
    console.error('Failed to retrieve filter settings', error);
  }
};

export const removeFilterSettings = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('FilterSettings');
    console.log('Filter settings removed');
  } catch (error) {
    console.error('Failed to remove filter settings', error);
  }
};
