import common from '../src/i18n/translations/en/common.json';
import auth from '../src/i18n/translations/en/auth.json';
import onboarding from '../src/i18n/translations/en/onboarding.json';
import welcome from '../src/i18n/translations/en/welcome.json';
import uploadYourPhoto from '../src/i18n/translations/en/uploadYourPhoto.json';
import profile from '../src/i18n/translations/en/profile.json';
import preferredGender from '../src/i18n/translations/en/preferredGender.json';
import imagePicker from '../src/i18n/translations/en/imagePicker.json';
import roles from '../src/i18n/translations/en/roles.json';
import enableNotification from '../src/i18n/translations/en/enableNotification.json';
import location from '../src/i18n/translations/en/location.json';
import myProfile from '../src/i18n/translations/en/myProfile.json';
import feedback from '../src/i18n/translations/en/feedback.json';
import goLive from '../src/i18n/translations/en/goLive.json';
import reportAccount from '../src/i18n/translations/en/reportAccount.json'
import settings from '../src/i18n/translations/en/settings.json';
import accounts from '../src/i18n/translations/en/accounts.json';
import userProfile from '../src/i18n/translations/en/userProfile.json';
import helpCenter from '../src/i18n/translations/en/helpCenter.json';
import flowers from '../src/i18n/translations/en/flowers.json';
import legal from '../src/i18n/translations/en/legal.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: typeof common;
      auth: typeof auth;
      onboarding: typeof onboarding;
      welcome: typeof welcome;
      uploadYourPhoto: typeof uploadYourPhoto;
      profile: typeof profile;
      preferredGender: typeof preferredGender;
      imagePicker: typeof imagePicker;
      roles: typeof roles;
      enableNotification: typeof enableNotification;
      location: typeof location;
      myProfile: typeof myProfile;
      feedback: typeof feedback;
      goLive: typeof goLive;
      reportAccount: typeof reportAccount;
      settings: typeof settings;
      accounts: typeof accounts;
      userProfile: typeof userProfile;
      helpCenter: typeof helpCenter;
      flowers: typeof flowers;
      legal: typeof legal;
    };
  }
}
