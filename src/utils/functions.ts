import Toast, {ToastType} from 'react-native-toast-message';
import {
  Alert,
  Keyboard,
  Linking,
  NativeSyntheticEvent,
  Platform,
  TextInput,
  TextInputKeyPressEventData,
} from 'react-native';
import GetLocation, {Location} from 'react-native-get-location';
import {
  request,
  check,
  PERMISSIONS,
  RESULTS,
  PermissionStatus,
} from 'react-native-permissions';
import {TImageFileData} from '../types/image.type';
import {GeoPosition} from 'react-native-geolocation-service';
import Geolocation from 'react-native-geolocation-service';
import MapView, {LatLng} from 'react-native-maps';
import {StrengthLevel} from '../types/common.type';
import {ICurrentUserResponse} from '../types/user-api.type';
import {MAX_SCREENS_UNSKIPPABLE} from '../constants/const';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';
import moment from 'moment';
import {Attachment, Message} from '../types/messages-api.type';
import {
  ISentRequestResponse,
  ISentRequest,
} from '../types/sent-request-api.type';
import DeviceInfo from 'react-native-device-info';

export const showToast = (type: ToastType, message: string) => {
  Toast.show({
    type: type,
    text1: message,
    props: {
      type: type,
      text1: message,
    },
  });
};

export const handleInputChange = (
  text: string,
  index: number,
  code: string[],
  setCode: React.Dispatch<React.SetStateAction<string[]>>,
  inputs: React.MutableRefObject<(TextInput | null)[]>,
) => {
  const newCode = [...code];
  if (/^[0-9]$/.test(text)) {
    newCode[index] = text;
    setCode(newCode);
    if (index < 3) {
      inputs.current[index + 1]?.focus();
    } else {
      Keyboard.dismiss();
    }
  } else if (text.length === 0) {
    newCode[index] = '';
    setCode(newCode);
    if (index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }
};

export const handleBackspace = (
  event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  index: number,
  code: string[],
  setCode: React.Dispatch<React.SetStateAction<string[]>>,
  inputs: React.MutableRefObject<(TextInput | null)[]>,
) => {
  if (event.nativeEvent.key === 'Backspace') {
    const newCode = [...code];
    if (!code[index] && index > 0) {
      newCode[index - 1] = '';
      inputs.current[index - 1]?.focus();
    } else if (code[index]) {
      newCode[index] = '';
    }
    setCode(newCode);
  }
};

export const otpTimer = (time: number): string => {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
};

// Android
export async function checkLocationPermissionAndroid(): Promise<PermissionStatus> {
  try {
    return await check(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
  } catch (error) {
    console.warn('Error checking location permission:', error);
    return RESULTS.DENIED;
  }
}

export async function requestLocationPermissionAndroid(
  showAlert = true,
): Promise<LatLng | null> {
  try {
    const currentStatus = await checkLocationPermissionAndroid();

    if (currentStatus === RESULTS.GRANTED) {
      const location: Location = await GetLocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      return {latitude: location.latitude, longitude: location.longitude};
    }

    const result = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);

    if (result === RESULTS.GRANTED) {
      const location: Location = await GetLocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      return {latitude: location.latitude, longitude: location.longitude};
    } else if (result === RESULTS.DENIED) {
      if (showAlert) {
        Alert.alert(
          'Location Permission Required',
          'Location access is denied. Please enable it to share your location on the map.',
        );
      }
      return null;
    } else if (result === RESULTS.BLOCKED) {
      if (showAlert) {
        Alert.alert(
          'Location Permission Blocked',
          'Location access is disabled. Please enable location in Settings to use this feature.',
          [
            {text: 'Cancel', style: 'cancel'},
            {text: 'Open Settings', onPress: () => Linking.openSettings()},
          ],
        );
      }
      return null;
    } else {
      return null;
    }
  } catch (error) {
    console.warn('Android location error:', error);
    showToast('error', 'Failed to get location. Please try again.');
    return null;
  }
}

// iOS
export async function checkLocationPermissionIos(): Promise<string> {
  try {
    return new Promise(resolve => {
      Geolocation.getCurrentPosition(
        () => resolve('granted'),
        () => resolve('denied'),
        {enableHighAccuracy: false, timeout: 1000, maximumAge: 0},
      );
    });
  } catch (error) {
    return 'denied';
  }
}

export async function requestLocationPermissionIos(
  showAlert = true,
): Promise<LatLng | null> {
  try {
    const currentStatus = await checkLocationPermissionIos();

    if (currentStatus === 'granted') {
      const location: GeoPosition = await new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          pos => resolve(pos),
          err => reject(err),
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
        );
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    }

    const result = await Geolocation.requestAuthorization('whenInUse');

    if (result === 'granted') {
      const location: GeoPosition = await new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          pos => resolve(pos),
          err => reject(err),
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
        );
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } else if ((result === 'denied' || result === 'disabled') && showAlert) {
      Alert.alert(
        'Location Permission Required',
        'Location access is denied or disabled. Please enable it in Settings to share your location on the map.',
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Open Settings', onPress: () => Linking.openSettings()},
        ],
      );
      return null;
    } else {
      return null;
    }
  } catch (error) {
    console.warn('iOS location error:', error);
    showToast('error', 'Failed to get location. Please try again.');
    return null;
  }
}

export const toggleLocation = async (
  value: boolean,
  setIsLocationEnabled: (val: boolean) => void,
  setCurrentLocation: (val: LatLng | null) => void,
  setLocationAddress: (val: string | null) => void,
  fetchLocationDetails: (lat: number, lng: number) => Promise<void>,
) => {
  if (value) {
    try {
      let location: LatLng | null = null;
      if (Platform.OS === 'android') {
        location = await requestLocationPermissionAndroid();
      } else if (Platform.OS === 'ios') {
        location = await requestLocationPermissionIos();
      }

      if (location) {
        setIsLocationEnabled(true);
        setCurrentLocation(location);
        fetchLocationDetails(location.latitude, location.longitude);
      } else {
        setIsLocationEnabled(false);
        setCurrentLocation(null);
        setLocationAddress('Not sharing location...');
      }
    } catch (error) {
      console.error('Error getting live location:', error);
      setIsLocationEnabled(false);
      setCurrentLocation(null);
      setLocationAddress('Not sharing location...');
    }
  } else {
    setIsLocationEnabled(false);
    setCurrentLocation(null);
    setLocationAddress('Not sharing location...');
  }
};

export const calculateAge = (dob: Date | string | undefined) => {
  if (dob) {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age.toString();
  }
  return '';
};

export const createFormData = (formData: any, keyName?: string): FormData => {
  const fd = new FormData();

  if (typeof formData === 'object' && !Array.isArray(formData) && !keyName) {
    for (const [key, value] of Object.entries(formData)) {
      if (value) {
        if (key === 'profile') {
          fd.append(key, {
            uri: (value as TImageFileData).path,
            type: (value as TImageFileData).mime || 'image/jpeg',
            name:
              (value as TImageFileData).filename || `photo_${Date.now()}.jpg`,
          });
        } else if (key === 'dob') {
          fd.append(key, (value as Date).toISOString().split('T')[0]);
        } else {
          fd.append(key, value);
        }
      }
    }
  } else if (Array.isArray(formData)) {
    formData.forEach(value => {
      if (keyName && value && value.path) {
        fd.append(keyName, {
          uri: (value as TImageFileData).path,
          type: (value as TImageFileData).mime || 'image/jpeg',
          name: (value as TImageFileData).filename || `photo_${Date.now()}.jpg`,
        });
      }
    });
  } else {
    keyName && fd.append(keyName, formData);
  }

  return fd;
};

export function HandleApiError(error: unknown) {
  console.log('Api Error', error);
}

export const getStrengthLevel = (conditionsMet: number): StrengthLevel => {
  if (conditionsMet <= 1) {
    return 'Very Weak';
  }
  if (conditionsMet <= 2) {
    return 'Weak';
  }
  if (conditionsMet <= 3) {
    return 'Moderate';
  }
  return 'Strong';
};

export const generateIsoString = (date: Date, time: Date) => {
  const combinedDateTime = new Date(date);
  combinedDateTime.setHours(time.getHours());
  combinedDateTime.setMinutes(time.getMinutes());
  combinedDateTime.setSeconds(0);
  combinedDateTime.setMilliseconds(0);

  const isoString = combinedDateTime.toISOString();
  return isoString;
};

export const checkIfProfileCompleted = (
  User: ICurrentUserResponse,
): boolean => {
  return User.profileCompletion > MAX_SCREENS_UNSKIPPABLE;
};

export const getFCMToken = async (): Promise<string | undefined> => {
  try {
    if (Platform.OS === 'ios') {
      const isEmulator = await DeviceInfo.isEmulator();
      if (isEmulator) {
        console.log('Skipping FCM token retrieval on iOS Simulator');
        return undefined;
      }
    }

    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      return fcmToken;
    } else {
      console.error('Failed', 'No token received');
      return undefined;
    }
  } catch (error) {
    console.error('An error occurred while retrieving token.', error);
    return undefined;
  }
};

export async function createChannels() {
  await notifee.createChannel({
    id: 'Chat',
    name: 'Chat Notifications',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });
  await notifee.createChannel({
    id: 'Connection',
    name: 'Connection Notifications',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });
}

export const formatDate = (date: Date): string => {
  const today = moment().startOf('day');
  const messageDate = moment(date);
  if (messageDate.isSame(today, 'day')) {
    return 'Today';
  } else if (messageDate.isSame(today.clone().subtract(1, 'days'), 'day')) {
    return 'Yesterday';
  } else {
    return messageDate.format('MMMM DD, YYYY');
  }
};

export const formatTime = (date: Date): string => {
  return moment(date).format('hh:mm A');
};

export const formatMessage = (
  _id: string,
  content: string,
  senderId: string,
  currentUserId: string,
  createdAt: Date | string,
  attachments: Attachment[] = [],
  type?: string,
): Message => {
  const isOutgoing: 'outgoing' | 'incoming' =
    senderId === currentUserId ? 'outgoing' : 'incoming';

  let date: Date;
  if (createdAt instanceof Date) {
    date = createdAt;
  } else {
    const parsed = new Date(createdAt);
    date = isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  return {
    _id,
    text: content,
    sender: isOutgoing,
    time: date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    date,
    attachments,
    type,
  };
};

export const showUserOnMap = (
  mapRef: React.RefObject<MapView>,
  location: LatLng,
) => {
  if (mapRef.current && location) {
    mapRef.current.animateToRegion(
      {
        latitude: location?.latitude,
        longitude: location?.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      2000,
    );
  }
};

export const mapSentRequests = (
  response: ISentRequestResponse,
): ISentRequest[] => {
  return (
    response?.data
      ?.filter(request => request?.status === 'pending')
      .map(request => ({
        ...request.user2,
        id: request.user2?._id || 'unknown',
        locations: request.user2?.locations || [],
      })) || []
  );
};
