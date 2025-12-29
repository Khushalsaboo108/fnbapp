import React, {useEffect} from 'react';
import CustomButton from './common/Button';
import {useTranslation} from 'react-i18next';
import {
  GoogleSignin,
  SignInResponse,
} from '@react-native-google-signin/google-signin';
import {GOOGLE_CLIENT_ID, IOS_CLIENT_ID} from '../constants/const';
import OAuthServices from '../services/oauth-api.service';
import {showToast} from '../utils/functions';
import {useAuth} from '../contexts/AuthContext';
import LoadingDialog from './LoadingDialog';

const GoogleLogin = ({mode}: {mode: 'signUp' | 'signIn'}) => {
  const {t} = useTranslation('auth');
  const auth = useAuth();
  const [loading, setLoading] = React.useState(false);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      const userInfo: SignInResponse = await GoogleSignin.signIn();
      console.log('UserInfo', userInfo);

      if (userInfo.data && userInfo.data.user.email && userInfo.data.user.id) {
        let response;
        if (mode === 'signUp') {
          response = await OAuthServices.oAuthSignUp({
            email: userInfo.data.user.email,
            id: userInfo.data.user.id,
            type: 'google',
          });
        } else {
          response = await OAuthServices.oAuthSignIn({
            email: userInfo.data.user.email,
            id: userInfo.data.user.id,
            type: 'google',
          });
        }
        response.tokens && (await auth.signIn(response.tokens));
        response.message && showToast('success', response.message);
        response && (await GoogleSignin.signOut());
      }
    } catch (error) {
      setLoading(false);
      console.log('Error', JSON.stringify(error));
      await GoogleSignin.signOut();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    GoogleSignin.configure({
      scopes: ['email'],
      webClientId: GOOGLE_CLIENT_ID,
      iosClientId: IOS_CLIENT_ID,
    });
  }, []);

  return (
    <>
      <LoadingDialog visible={loading} />
      <CustomButton
        title={
          mode === 'signUp' ? t('signUpWithGoogle') : t('signInWithGoogle')
        }
        variant="outlined"
        onPress={signInWithGoogle}
      />
    </>
  );
};

export default GoogleLogin;
