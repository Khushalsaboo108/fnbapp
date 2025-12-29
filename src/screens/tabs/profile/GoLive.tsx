import React, {useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import MapView, {Marker, MapPressEvent, LatLng} from 'react-native-maps';
import {NavigationProp, ParamListBase, useFocusEffect} from '@react-navigation/native';
import ThemedView from '../../../components/themed/ThemedView';
import BackButton from '../../../components/buttons/BackButton';
import CustomButton from '../../../components/common/Button';
import CustomTextInput from '../../../components/common/Input';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import {useAppTheme} from '../../../contexts/ThemeContext';
import ThemedText from '../../../components/themed/ThemedText';
import {useTranslation} from 'react-i18next';
import AuthFooter from '../../../components/common/AuthFooter';
import {Controller, useForm} from 'react-hook-form';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import {defaultMapStyle} from '../../../assets/styles/map-style';
import DateTimePickerDialog from '../../../components/common/DateTimePicker';
import {TextInput} from 'react-native-paper';
import {MAX_ENTERTAINING_HOURS} from '../../../constants/const';
import GoogleSearchInput from '../../../components/GoogleSearchInput';
import CustomTextAreaInput from '../../../components/common/TextAreaInput';
import {
  requestLocationPermissionAndroid,
  requestLocationPermissionIos,
  showToast,
  showUserOnMap,
} from '../../../utils/functions';
import {EntertainingApiService} from '../../../services/entertaining-api.service';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import CustomModal from '../../../components/common/Modal';
import {CommonFlowerIcon, LiveButtonIcon} from '../../../assets/images';

type TFormData = {
  venue: string;
  address: string;
  landmark: string;
  startTime: Date;
  endTime: Date;
};

type TSelectedDateTimeField = 'startTime' | 'endTime' | null;

const GoLiveScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('goLive');
  const [markerPosition, setMarkerPosition] = useState<LatLng | null>(null);
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);
  const [selectedDateTimeField, setSelectedDateTimeField] =
    useState<TSelectedDateTimeField>(null);
  // const [showUserLocation, setShowUserLocation] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    watch,
    clearErrors,
    reset,
    resetField,
    formState: {errors},
  } = useForm<TFormData>();
  const loadingDialog = useLoadingDialog();
  const startTime = watch('startTime');
  const endTime = watch('endTime');
  const maxEndTime =
    startTime &&
    new Date(startTime.getTime() + MAX_ENTERTAINING_HOURS * 60 * 60 * 1000);
  const mapRef = useRef<MapView>(null);
  const [isModalvisible, setIsModalVisible] = useState(false);

  const {data: entertainingStatus, isLoading: entertainingStatusLoading} =
    useSWR(
      SwrConf.Entertaining.get.key,
      SwrConf.Entertaining.get.fetcher,
      SwrConf.Entertaining.get.config,
    );

  // const showLocationPermissionPopup = async () => {
  //   Alert.alert(
  //     'Share Location',
  //     'Would you like to show your location on the map?',
  //     [
  //       {
  //         text: 'No',
  //         style: 'cancel',
  //         onPress: () => {
  //           setShowUserLocation(false);
  //         },
  //       },
  //       {
  //         text: 'Yes',
  //         onPress: async () => {
  //           try {
  //             const locationRequest =
  //               Platform.OS === 'ios'
  //                 ? await requestLocationPermissionIos()
  //                 : await requestLocationPermissionAndroid();
  //             
  //             if (locationRequest) {
  //               setShowUserLocation(true);
  //               showUserOnMap(mapRef, locationRequest);
  //             } else {
  //               setShowUserLocation(false);
  //             }
  //           } catch (error) {
  //             setShowUserLocation(false);
  //             console.error('Error getting location:', error);
  //           }
  //         },
  //       },
  //     ],
  //     { cancelable: false }
  //   );
  // };

  const showDateTimePicker = (field: TSelectedDateTimeField) => {
    setSelectedDateTimeField(field);
    setIsDateTimePickerVisible(true);
  };

  const onDateTimePickerChange = (date: Date) => {
    if (selectedDateTimeField === 'startTime') {
      setValue('startTime', date);
      resetField('endTime');
      clearErrors('startTime');
    } else if (selectedDateTimeField === 'endTime') {
      setValue('endTime', date);
      clearErrors('endTime');
    }
  };

  const handleAddressSelect = (venue: string, address: string) => {
    setValue('venue', venue);
    setValue('address', address);
    clearErrors('address');
  };

  const onSubmit = async (formData: TFormData) => {
    loadingDialog.show();
    if (!markerPosition) {
      showToast('error', 'Please select a location on the map');
      return;
    }
    const eventData = {...formData, coordinates: markerPosition};
    console.log(eventData);
  
    try {
      const response = await EntertainingApiService.createEntertainingEvent(eventData);
      if (response.message) {
        showToast('success', response.message);
        await mutate(SwrConf.Entertaining.get.key);
        navigation.goBack();
      }
    } catch (error) {
      throw error;
    } finally {
      loadingDialog.hide();
    }
  };  

  const handleDelete = async () => {
    if (entertainingStatus?.data?._id) {
      try {
        const response = await EntertainingApiService.deleteMyEntertainingEvent(
          entertainingStatus?.data?._id,
        );
        if (response.message) {
          showToast('success', response.message);
          mutate(SwrConf.Entertaining.get.key, {reset: true});
          navigation.goBack();
        }
      } catch (error) {
        throw error;
      }
    }
  };

  useEffect(() => {
    markerPosition && showUserOnMap(mapRef, markerPosition);
  }, [markerPosition]);

  useEffect(() => {
    if (entertainingStatusLoading) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
    }
  }, [entertainingStatusLoading, loadingDialog]);

  useEffect(() => {
    if (entertainingStatus && entertainingStatus.data) {
      setValue('venue', entertainingStatus.data.venue);
      setValue('address', entertainingStatus.data.address);
      setValue('landmark', entertainingStatus.data.landmark);
      setValue('startTime', new Date(entertainingStatus.data.startTime));
      setValue('endTime', new Date(entertainingStatus.data.endTime));
      setMarkerPosition(entertainingStatus.data.coordinates);
    }
  }, [entertainingStatus, reset, setValue]);

  // useFocusEffect(
  //   React.useCallback(() => {
  //     const timer = setTimeout(() => {
  //       showLocationPermissionPopup();
  //     }, 300);

  //     return () => {
  //       clearTimeout(timer);
  //       setShowUserLocation(false);
  //     };
  //   }, [])
  // );

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <DateTimePickerDialog
        mode={'datetime'}
        isFocused={isDateTimePickerVisible}
        setIsFocused={setIsDateTimePickerVisible}
        date={getValues(
          selectedDateTimeField === 'startTime'
            ? 'startTime'
            : endTime
            ? 'endTime'
            : 'startTime',
        )}
        onChange={onDateTimePickerChange}
        minDate={selectedDateTimeField === 'startTime' ? new Date() : startTime}
        maxDate={selectedDateTimeField === 'endTime' ? maxEndTime : null}
      />
      <ThemedView style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.mapStyle}
          customMapStyle={defaultMapStyle}
          showsUserLocation={false}
          showsMyLocationButton={false}
          zoomEnabled={true}
          scrollEnabled={true}
          mapPadding={{top: 20, right: 0, bottom: 0, left: 0}}
          onPress={(event: MapPressEvent) =>
            setMarkerPosition(event.nativeEvent.coordinate)
          }>
          {markerPosition && <Marker coordinate={markerPosition} draggable />}
        </MapView>
        <ThemedSafeArea style={styles.backButtonWrapper}>
          <BackButton onPress={() => navigation.goBack()} />
        </ThemedSafeArea>
      </ThemedView>
      <ThemedScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.container}
        lightColor={theme.colors.neutralLight}>
        <ThemedView style={styles.formContainer}>
          <ThemedView style={styles.textContainer}>
            <Image source={LiveButtonIcon} style={styles.icon} />
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.title}>
              {t('goLive')}
            </ThemedText>
          </ThemedView>
          <Controller
            control={control}
            name="venue"
            rules={{
              required: 'Venue is required',
            }}
            render={({field: {onChange, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <GoogleSearchInput
                  setMarkerPosition={setMarkerPosition}
                  placeholder={t('venue')}
                  label={t('venue')}
                  labelIcon={'location-dot'}
                  onAddressSelect={handleAddressSelect}
                  value={value}
                  onChange={onChange}
                />
                {errors.venue && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.venue.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />
          <Controller
            control={control}
            name="address"
            rules={{
              required: 'Address is required',
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextAreaInput
                  label={t('address')}
                  placeholder={t('address')}
                  bordered
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  autoCapitalize={'none'}
                />
                {errors.address && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.address.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />
          <Controller
            control={control}
            name="landmark"
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextInput
                  label={t('landmark')}
                  placeholder={t('landmark')}
                  value={value}
                  bordered
                  isOptional
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize={'none'}
                />
                {errors.landmark && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.landmark.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />
          <Controller
            control={control}
            name="startTime"
            rules={{
              required: 'Start time is required',
            }}
            render={({field: {onBlur, value}}) => (
              <TouchableOpacity
                onPress={() => showDateTimePicker('startTime')}
                style={styles.timePicker}>
                <ThemedView style={styles.textBoxContainer}>
                  <CustomTextInput
                    label={t('liveStart')}
                    placeholder={t('selectTime')}
                    value={
                      value
                        ? value.toLocaleString([], {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''
                    }
                    bordered
                    onBlur={onBlur}
                    autoCapitalize={'none'}
                    editable={false}
                    right={
                      <TextInput.Icon
                        icon={'calendar'}
                        onPress={() => showDateTimePicker('startTime')}
                      />
                    }
                  />
                  {errors.startTime && (
                    <ThemedText
                      lightColor={theme.colors.error}
                      style={styles.errorText}>
                      {errors.startTime.message}
                    </ThemedText>
                  )}
                </ThemedView>
              </TouchableOpacity>
            )}
          />
          <Controller
            control={control}
            name="endTime"
            rules={{
              required: 'End time is required',
            }}
            render={({field: {onBlur, value}}) => (
              <TouchableOpacity
                onPress={() => showDateTimePicker('endTime')}
                disabled={!startTime}
                style={[styles.timePicker]}>
                <ThemedView style={styles.textBoxContainer}>
                  <CustomTextInput
                    label={t('liveEnd')}
                    placeholder={t('selectTime')}
                    value={
                      value
                        ? value.toLocaleString([], {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''
                    }
                    bordered
                    onBlur={onBlur}
                    autoCapitalize={'none'}
                    editable={false}
                    disabled={!startTime}
                    right={
                      <TextInput.Icon
                        icon={'calendar'}
                        onPress={() => showDateTimePicker('endTime')}
                      />
                    }
                  />
                  {errors.endTime && (
                    <ThemedText
                      lightColor={theme.colors.error}
                      style={styles.errorText}>
                      {errors.endTime.message}
                    </ThemedText>
                  )}
                </ThemedView>
              </TouchableOpacity>
            )}
          />
          <ThemedView style={styles.buttonContainer}>
          <CustomButton
            title={
              entertainingStatus && entertainingStatus.data
                ? new Date() >= startTime && new Date() <= endTime
                  ? 'Update Entertaining Now'
                  : 'Update Details'
                : t('goLive')
            }
            style={
              new Date() >= startTime &&
              new Date() <= endTime && {
                backgroundColor: theme.colors.success,
              }
            }
            onPress={handleSubmit(onSubmit)}
          />
          {entertainingStatus && entertainingStatus.data && (
            <>
              <CustomButton
                title={'Turn Off Entertaining Now'}
                onPress={() => setIsModalVisible(true)}
                style={{backgroundColor: theme.colors.error}}
              />
              <CustomModal
                visible={isModalvisible}
                setVisible={setIsModalVisible}
                title="Turn Off Entertaining Now?"
                onSubmit={handleDelete}
              />
            </>
          )}
          </ThemedView>
          <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
        </ThemedView>
      </ThemedScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
  },
  mapContainer: {
    width: '100%',
    height: 320,
  },
  mapStyle: {
    ...StyleSheet.absoluteFillObject,
  },
  backButtonWrapper: {
    position: 'absolute',
    zIndex: 1,
    marginTop: 35,
    marginLeft: 35,
  },
  container: {
    marginTop: -28,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  formContainer: {
    flex: 1,
    width: '90%',
    marginHorizontal: 'auto',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 20,
    gap: 20,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 32,
    height: 32,
    marginBottom: 4,
  },
  buttonContainer: {
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    gap: 20,
  },
  timePicker: {
    flex: 1,
  },
  textBoxContainer: {
    gap: 8,
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    margin: 'auto',
    fontFamily: 'Poppins-Regular',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default GoLiveScreen;