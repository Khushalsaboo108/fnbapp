import {MD3LightTheme, MD3DarkTheme, MD3Theme} from 'react-native-paper';

export interface CustomTheme extends MD3Theme {
  colors: MD3Theme['colors'] & {
    accent?: string;
    neutralDark?: string;
    neutralLight?: string;
    disabled?: string;
    placeholder?: string;
    success?: string;
    grey?: string;
    lightGrey?: string;
    stroke?: string;
    text?: string;
    info?: string;
    overlay?: string;
    secondaryGradient?: string[];
    overlayDark?: string;
  };
}

export const lightTheme: CustomTheme = {
  ...MD3LightTheme,
  roundness: 8,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#FF6F61',
    secondary: '#FF8C42',
    accent: '#FFD700',
    background: '#FFF5E1',
    neutralDark: '#333333',
    neutralLight: '#FFF',
    disabled: '#9C9C9C',
    placeholder: '#626262',
    success: '#13E398',
    error: '#ED4337',
    grey: '#828693',
    lightGrey: '#ECECEC',
    stroke: '#E5E5E5',
    text: '#070F26',
    info: '#17A2B8',
    overlay: 'rgba(0, 0, 0, 0.4)',
    overlayDark: 'rgba(0, 0, 0, 0.1)',
    secondaryGradient: [
      'rgba(75, 22, 76, 0)',
      'rgba(75, 22, 76, 0)',
      'rgba(244, 106, 96, 1)',
    ],
  },
};

export const darkTheme: CustomTheme = {
  ...MD3DarkTheme,
  roundness: 8,
  colors: {
    ...MD3DarkTheme.colors,
  },
};
