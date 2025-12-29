import React from 'react';
import CustomButton from './common/Button';
import {useTranslation} from 'react-i18next';
import {
  AccessToken,
  GraphRequest,
  GraphRequestManager,
  LoginManager,
} from 'react-native-fbsdk-next';
import OAuthServices from '../services/oauth-api.service';
import {showToast} from '../utils/functions';
import {useAuth} from '../contexts/AuthContext';
import {useLoadingDialog} from '../contexts/LoadingContext';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';

const FacebookLogin = ({mode}: {mode: 'signUp' | 'signIn'}) => {
  const {t} = useTranslation('auth');
  const auth = useAuth();
  const loadingDialog = useLoadingDialog();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const handleData = async (
    userData: {id: string; email?: string} | undefined,
  ) => {
    if (!userData) {
      showToast('error', 'Failed to fetch user data');
      return;
    }
    if (!userData.email) {
      showToast('error', 'Email is not registered with Facebook');
      navigation.navigate('GetEmail', {id: userData.id, mode: mode});
      return;
    }
    try {
      loadingDialog.show();
      let response;
      if (mode === 'signUp') {
        response = await OAuthServices.oAuthSignUp({
          email: userData.email,
          id: userData.id,
          type: 'facebook',
        });
      } else {
        response = await OAuthServices.oAuthSignIn({
          email: userData.email,
          id: userData.id,
          type: 'facebook',
        });
      }
      response && (await auth.signIn(response.tokens));
      response.message && showToast('success', response.message);
    } catch (error) {
      console.error('OAuth Login Error:', error);
      showToast('error', 'Login failed, please try again');
    } finally {
      loadingDialog.hide();
    }    
  };

  const signInWithFacebook = async () => {
    try {
      const result = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ]);
      if (result.isCancelled) {
        console.log('User cancelled the login');
        return;
      }
      const accessToken = await AccessToken.getCurrentAccessToken();
      if (!accessToken) {
        console.log('Something went wrong obtaining access token');
        return;
      }

      const infoRequest = new GraphRequest(
        '/me',
        {
          parameters: {
            fields: {
              string: 'id,email',
            },
          },
          accessToken: accessToken.accessToken,
        },
        async (error, profileData: Record<string, unknown> | undefined) => {
          const userData = profileData as {id: string; email?: string};
          if (error) {
            showToast('error', 'Failed to fetch user data');
          } else {
            await handleData(userData);
          }
        },
      );

      new GraphRequestManager().addRequest(infoRequest).start();
    } catch (error) {
      console.log('Facebook login failed with error:', error);
    }
  };

  return (
    <CustomButton
      title={
        mode === 'signUp' ? t('signUpWithFacebook') : t('signInWithFacebook')
      }
      variant="outlined"
      onPress={signInWithFacebook}
    />
  );
};

export default FacebookLogin;
