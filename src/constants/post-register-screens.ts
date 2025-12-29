import EnableNotificationScreen from '../components/EnableNotification';
import MapScreen from '../components/Map';
import WelcomeScreen from '../components/Welcome';
import TabLayout from '../layouts/TabLayout';
import EnableLocationScreen from '../screens/post-register/EnableLocation';
import LayoutNavigator from '../screens/post-register/Navigator';
import PreferredGenderScreen from '../screens/post-register/PreferredGender';
import ProfileDetailsScreen from '../screens/post-register/ProfileDetails';
import RolesScreen from '../screens/post-register/Roles';
import UploadPhotoScreen from '../screens/post-register/UploadYourPhoto';

export const screens = [
  {
    id: 'Navs',
    name: 'Navigator',
    screen: LayoutNavigator,
  },
  {
    id: 0,
    name: 'Roles',
    screen: RolesScreen,
  },
  {
    id: 1,
    name: 'ProfileDetails',
    screen: ProfileDetailsScreen,
  },
  {
    id: 2,
    name: 'PreferredGender',
    screen: PreferredGenderScreen,
  },
  {
    id: 3,
    name: 'EnableLocation',
    screen: EnableLocationScreen,
  },
  {
    id: 'Map',
    name: 'Map',
    screen: MapScreen,
  },
  {
    id: 4,
    name: 'UploadPhotos',
    screen: UploadPhotoScreen,
  },
  {
    id: 5,
    name: 'EnableNotification',
    screen: EnableNotificationScreen,
  },
  {
    id: 6,
    name: 'Welcome',
    screen: WelcomeScreen,
  },
  {
    id: 'Tabs',
    name: 'TabLayout',
    screen: TabLayout,
  },
];
