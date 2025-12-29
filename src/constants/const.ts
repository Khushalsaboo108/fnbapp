import { StrengthLevel } from '../types/common.type';

const ENV = 'development';

const CONFIG = {
  local: {
    baseUrl: 'https://25fh9c86-8000.inc1.devtunnels.ms/api/',
    socketUrl: 'wss://25fh9c86-8000.inc1.devtunnels.ms',
  },
  development: {
    baseUrl: 'https://staging-backend.fnb-social.com/api/',
    socketUrl: 'wss://staging-backend.fnb-social.com',
  },
  production: {
    baseUrl: 'https://backend.fnb-social.com/api/',
    socketUrl: 'wss://backend.fnb-social.com',
  },
};

const currentConfig = CONFIG[ENV];

export const BASE_URL = currentConfig.baseUrl;
export const Socket_URL = currentConfig.socketUrl;

export const NEW_REQUEST = 'NEW_REQUEST';
export const NEW_MESSAGE = 'NEW_MESSAGE';
export const NEW_MESSAGE_ALERT = 'NEW_MESSAGE_ALERT';

export const GOOGLE_MAPS_BASE_URL =
  'https://maps.googleapis.com/maps/api/geocode/json';
export const GOOGLE_MAPS_API_KEY = 'AIzaSyDqdzV5iqZ3c5RKRsAqjCrCE2Ve9GTHRck';
export const GOOGLE_CLIENT_ID =
  "590084036414-qgontimsfd21hp7d2jb84ckeo8uf3795.apps.googleusercontent.com";
export const IOS_CLIENT_ID =
  '590084036414-1ri1n200k28jumm7eah5jugocd89vkne.apps.googleusercontent.com';

export const productIds = ['com.fnb_social_app.flowers'];

export const USER_GENDER = [
  { name: 'Male', value: 'MALE' },
  { name: 'Female', value: 'FEMALE' },
  { name: 'Other', value: 'OTHER' },
  { name: 'Prefer Not To Say', value: null },
];

export const PREFERRED_GENDER = [
  { key: 'FEMALE' },
  { key: 'MALE' },
  { key: 'EVERYONE' },
];

export const MIN_USER_AGE = 18;
export const MAX_USER_AGE = 100;

export const MAX_ENTERTAINING_HOURS = 72;

export const MAX_IMAGES_COUNT = 8;

export const MAX_SCREENS_UNSKIPPABLE = 3;

export const OTP_TIMER_DURATION = 180;

export const EMAILREGEX = /^\s*\S+@\S+\.\S+\s*$/;
export const PHONEREGEX = /^\d{10}$/;
export const NUMBERREGEX = /^[0-9]*$/;
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 50;

export const PASSWORD_RULES = {
  required: 'Password is required',
  minLength: {
    value: MIN_PASSWORD_LENGTH,
    message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
  },
  maxLength: {
    value: MAX_PASSWORD_LENGTH,
    message: `Password must be at least ${MAX_PASSWORD_LENGTH} characters`,
  },
  validate: {
    hasUpperCase: (value: string) =>
      /[A-Z]/.test(value) ||
      'Password must contain at least one uppercase letter',
    hasLowerCase: (value: string) =>
      /[a-z]/.test(value) ||
      'Password must contain at least one lowercase letter',
    hasNumber: (value: string) =>
      /\d/.test(value) || 'Password must contain at least one number',
    hasSpecialChar: (value: string) =>
      /\W/.test(value) ||
      'Password must contain at least one special character',
  },
};

export const APP_RULES = [
  {
    title: 'rules.title1',
    description: 'rules.description1',
  },
  {
    title: 'rules.title2',
    description: 'rules.description2',
  },
  {
    title: 'rules.title3',
    description: 'rules.description3',
  },
  {
    title: 'rules.title4',
    description: 'rules.description4',
  },
];

export const DEFAULT_FILTERS = {
  gender: 'EVERYONE',
  age: [18, 100],
  km: 500,
  role: 'BOTH',
  page: 1,
  limit: 20,
};

export const STRENGTH_COLORS: Record<StrengthLevel, string> = {
  'Very Weak': '#ff4d4d',
  Weak: '#ff944d',
  Moderate: '#ffd11a',
  Strong: '#33cc33',
};
