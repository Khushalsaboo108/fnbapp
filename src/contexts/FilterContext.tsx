import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import {
  storeFilterSettings,
  getFilterSettings,
  removeFilterSettings,
} from '../utils/filter-storage';
import {TFilterSettings} from '../types/filter.type';
import {DEFAULT_FILTERS} from '../constants/const';
import useSWR from 'swr';
import {SwrConf} from '../configs/swr-fetcher';
import {useAuth} from './AuthContext';

interface FilterContextType {
  filterState: TFilterSettings;
  setFilters: (newFilters: TFilterSettings) => void;
  clearFilters: () => Promise<void>;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const useFilter = (): FilterContextType => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilter must be used within a FilterProvider');
  }
  return context;
};

export const FilterProvider = ({children}: {children: ReactNode}) => {
  const auth = useAuth();
  const {data: User} = useSWR(
    auth.isAuthenticated && auth.session?.accessToken
      ? SwrConf.User.profile.key
      : null,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const [filterState, setFilterState] = useState<TFilterSettings>({
    ...DEFAULT_FILTERS,
    gender: User?.preferredGender ?? 'EVERYONE',
  });  

  useEffect(() => {
    const loadStoredFilters = async () => {
      try {
        const storedFilters = await getFilterSettings();
        if (storedFilters) {
          setFilterState(prevFilters => ({
            ...prevFilters,
            ...storedFilters,
          }));
        }
      } catch (error) {
        console.error('Error fetching filters');
        throw error;
      }
    };
    loadStoredFilters();
  }, [User]);

  const setFilters = async (newFilters: TFilterSettings) => {
    setFilterState(prevFilters => {
      const updatedFilters = {...prevFilters, ...newFilters};
      if (JSON.stringify(updatedFilters) !== JSON.stringify(prevFilters)) {
        console.log('Storing Updated Filters:', updatedFilters);
        storeFilterSettings(updatedFilters);
        return updatedFilters;
      }
      return prevFilters;
    });
  };

  const clearFilters = async () => {
    setFilterState({
      ...DEFAULT_FILTERS,
      gender:
        User && User.preferredGender && User.preferredGender !== 'EVERYONE'
          ? User.preferredGender
          : null,
    });
    await removeFilterSettings();
  };

  return (
    <FilterContext.Provider value={{filterState, setFilters, clearFilters}}>
      {children}
    </FilterContext.Provider>
  );
};
