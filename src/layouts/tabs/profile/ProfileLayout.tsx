import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ProfileScreen from '../../../screens/tabs/profile/Profile';
import Settings from '../../../components/Settings';
import Accounts from '../../../components/Accounts';
import AddPromptScreen from '../../../screens/tabs/profile/AddPrompt';
import EditPromptScreen from '../../../screens/tabs/profile/EditPrompt';
import HelpCenter from '../../../components/HelpCenter';
import FeedbackScreen from '../../../screens/tabs/profile/Feedback';
import GoLiveScreen from '../../../screens/tabs/profile/GoLive';
import EditProfileLayout from './EditProfileLayout';
import Transactions from '../../../components/Transactions';
// import Flowers from '../../../components/Flowers';
import TermsConditions from '../../../components/TermsConditions';
import PrivacyPolicy from '../../../components/PrivacyPolicy';
import BlockedUsersScreen from '../../../components/Blocked';

const Stack = createNativeStackNavigator();

const ProfileLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Accounts" component={Accounts} />
      <Stack.Screen name="HelpCenter" component={HelpCenter} />
      <Stack.Screen name="EditProfileLayout" component={EditProfileLayout} />
      <Stack.Screen name="AddPrompt" component={AddPromptScreen} />
      <Stack.Screen name="EditPrompt" component={EditPromptScreen} />
      <Stack.Screen name="Feedback" component={FeedbackScreen} />
      <Stack.Screen name="GoLive" component={GoLiveScreen} />
      <Stack.Screen name="Transactions" component={Transactions} />
      {/* <Stack.Screen name="Flowers" component={Flowers} /> */}
      <Stack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
      <Stack.Screen name="TermsConditions" component={TermsConditions} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
    </Stack.Navigator>
  );
};

export default ProfileLayout;
