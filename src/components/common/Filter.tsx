import React, {useEffect, useState} from 'react';
import {Platform, StyleSheet} from 'react-native';
import CommonHeader from './CommonHeader';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedScrollView from '../themed/ThemedScrollView';
import {useFilter} from '../../contexts/FilterContext';
import CustomButton from './Button';
import CustomDropdown from './Dropdown';
import ThemedView from '../themed/ThemedView';
import useSWR from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import CustomRangeSlider from './RangeSlider';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {
  requestLocationPermissionAndroid,
  requestLocationPermissionIos,
  showToast,
} from '../../utils/functions';
import {
  NavigationProp,
  ParamListBase,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import CustomSingleSlider from './SingleRangeSlider';
import ThemedSafeArea from '../themed/ThemedSafeArea';
import AuthFooter from './AuthFooter';
import {DEFAULT_FILTERS} from '../../constants/const';
import {TFilterSettings, ILocation} from '../../types/filter.type';
import {ROLES_DATA, USER_FILTER_GENDER} from '../../constants/filter-constants';
import {LocationServices} from '../../services/location-api.service';

const Filter = ({navigation}: {navigation: NavigationProp<ParamListBase>}) => {
  const {theme} = useAppTheme();
  const {filterState, setFilters, clearFilters} = useFilter();
  const loadingDialog = useLoadingDialog();
  const [filterData, setFilterData] = useState<TFilterSettings>(filterState);

  const route =
    useRoute<RouteProp<{Filter: {selectedLocation?: ILocation}}, 'Filter'>>();

  const {data: User, isLoading: userIsLoading} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const handleApplyFilters = async () => {
    loadingDialog.show();
    try {
      if (
        filterData.location?.coordinates &&
        filterData.location !== filterState.location
      ) {
        const payload = {
          type: filterData.location.type,
          address: filterData.location.address,
          coordinates: {
            latitude: filterData.location.coordinates.latitude,
            longitude: filterData.location.coordinates.longitude,
          },
        };

        await LocationServices.setUserLocation(payload);
      }

      setFilters(filterData);
      showToast('success', 'Filters applied successfully!');
      navigation.goBack();
    } catch (error) {
      showToast('error', 'Error applying filters');
    } finally {
      loadingDialog.hide();
    }
  };

  const handleResetFilters = async () => {
    loadingDialog.show();
    try {
      await clearFilters();
      setFilterData({
        ...DEFAULT_FILTERS,
        gender: User?.preferredGender ?? 'EVERYONE',
      });
      showToast('success', 'Filter reset successfully!');
    } catch (error) {
      showToast('error', 'Error clearing filters!');
    } finally {
      loadingDialog.hide();
    }
  };

  useEffect(() => {
    setFilterData(filterState);
  }, [filterState]);

  useEffect(() => {
    if (userIsLoading) loadingDialog.show();
    else loadingDialog.hide();
  }, [loadingDialog, userIsLoading]);

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setFilterData(prev => ({
        ...prev,
        location: route.params.selectedLocation,
      }));

      showToast('success', 'Manual location selected!');
      navigation.navigate('EntertainingNowLayout', {screen: 'EntertainingNow'});
    }
  }, [route.params?.selectedLocation]);

  const handleUseCurrentLocation = async () => {
    loadingDialog.show();
    try {
      const coords =
        Platform.OS === 'ios'
          ? await requestLocationPermissionIos(true)
          : await requestLocationPermissionAndroid(true);

      if (coords) {
        const payload: ILocation = {
          type: 'Home',
          address: 'Home',
          coordinates: {
            latitude: coords.latitude,
            longitude: coords.longitude,
          },
        };

        await LocationServices.setUserLocation(payload);

        setFilterData(prev => ({...prev, location: payload}));
        setFilters({...filterData, location: payload});

        showToast('success', 'Current location set successfully!');
        navigation.navigate('EntertainingNowLayout', {
          screen: 'EntertainingNow',
        });
      }
    } catch (error) {
      showToast('error', 'Error setting current location');
    } finally {
      loadingDialog.hide();
    }
  };

  const handlePickManualLocation = () => {
    navigation.navigate('Map', {fromScreen: 'Filter'});
    showToast('info', 'Select location on map.');
  };

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <CommonHeader headerText={'Filter Options'} />
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <CustomDropdown
            data={USER_FILTER_GENDER}
            value={filterData.gender}
            onChange={(newValue: string | null) =>
              setFilterData(prevData => ({...prevData, gender: newValue}))
            }
            placeholder="Select your preferred gender"
            label="Preferred Gender"
          />
          <CustomDropdown
            data={ROLES_DATA}
            value={filterData.role ?? 'BOTH'}
            onChange={(newValue: string | null) =>
              setFilterData(prevData => ({
                ...prevData,
                role: newValue ?? 'BOTH',
              }))
            }
            label="Role"
          />
          <CustomRangeSlider
            min={18}
            max={100}
            value={filterData.age}
            onChange={(newValue: number[]) =>
              setFilterData(prevData => ({...prevData, age: newValue}))
            }
            label="Age Range"
          />
          <CustomSingleSlider
            min={10}
            max={500}
            value={filterData.km}
            onChange={(newValue: number) =>
              setFilterData(prevData => ({...prevData, km: newValue}))
            }
            label="Distance (km)"
          />

          <CustomButton
            title="Use Current Location"
            onPress={handleUseCurrentLocation}
          />

          <CustomButton
            title="Pick Manual Location"
            onPress={handlePickManualLocation}
          />
        </ThemedView>

        <ThemedView style={styles.container}>
          <CustomButton title="Apply Filters" onPress={handleApplyFilters} />
          <CustomButton title="Reset Filters" onPress={handleResetFilters} />
        </ThemedView>

        <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, gap: 48},
  container: {width: '90%', marginHorizontal: 'auto', gap: 24},
});

export default Filter;
