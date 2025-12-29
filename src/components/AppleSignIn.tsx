import React, { useState } from 'react';
import { Platform } from 'react-native';
import CustomButton from './common/Button';
import { useTranslation } from 'react-i18next';
import {
  appleAuth,
} from '@invertase/react-native-apple-authentication';
import { useAuth } from '../contexts/AuthContext';
import OAuthServices from '../services/oauth-api.service';
import { showToast } from '../utils/functions';
import LoadingDialog from './LoadingDialog';
import { storeSiwaData } from '../utils/siwa-storage';

const AppleLogin = ({ mode }: { mode: 'signUp' | 'signIn' }) => {
  const { t } = useTranslation('auth');
  const auth = useAuth();
  const [loading, setLoading] = useState(false);

  const signInWithApple = async () => {
    try {
      setLoading(true);

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });

      console.log('LOG: AppleAuth response:', appleAuthRequestResponse);

      const { user, email, identityToken, fullName } = appleAuthRequestResponse;

      if (!identityToken || !user) {
        console.error('ERROR: Apple Sign-In failed. Please try again.');
        setLoading(false);
        return;
      }

      const appleEmail = email || `${user}@appleid.apple.com`;
      const givenName = fullName?.givenName || '';
      const familyName = fullName?.familyName || '';

      console.log(`LOG: Name received from Apple: ${givenName} ${familyName}`);

      let response;
      if (mode === 'signUp') {
        const siwaData = {
          isAppleSignup: true,
          firstName: givenName,
          lastName: familyName,
        };
        await storeSiwaData(siwaData);
        console.log(`LOG: SiwA data stored in storage for retrieval in profile screen.`);

        response = await OAuthServices.oAuthSignUp({
          email: appleEmail,
          id: user,
          type: 'apple',
          firstName: givenName,
          lastName: familyName,
        });
        console.log('LOG: SignUp Tokens:', response.tokens);
      } else {
        response = await OAuthServices.oAuthSignIn({
          email: appleEmail,
          id: user,
          type: 'apple',
        });
        console.log('LOG: SignIn Tokens:', response.tokens);
      }

      if (response.tokens) {
        await auth.signIn(response.tokens);
        console.log('LOG: Token stored and axios headers set. Layout switch triggered.');
      }

      if (response.message) {
        showToast('success', response.message);
      }
    } catch (error: any) {
      console.log('ERROR: Apple Sign-In Error:', JSON.stringify(error));
      console.error('ERROR: Apple Sign-In failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (Platform.OS !== 'ios') return null;

  return (
    <>
      <CustomButton
        title={mode === 'signUp' ? t('signUpWithApple') : t('signInWithApple')}
        variant="outlined"
        onPress={signInWithApple}
        disabled={loading}
      />
      <LoadingDialog visible={loading} />
    </>
  );
};

export default AppleLogin;