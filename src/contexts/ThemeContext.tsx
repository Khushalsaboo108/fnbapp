import React, {
  createContext,
  useState,
  useMemo,
  ReactNode,
  useContext,
} from 'react';
import {lightTheme, darkTheme, CustomTheme} from '../themes';

interface ThemeContextType {
  theme: CustomTheme;
  isDarkTheme: boolean;
  toggleTheme: () => void;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeContext = createContext<ThemeContextType>({
  theme: lightTheme,
  isDarkTheme: false,
  toggleTheme: () => {},
});

export const useAppTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export const ThemeProvider = ({children}: ThemeProviderProps) => {
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const theme = isDarkTheme ? darkTheme : lightTheme;

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  const contextValue = useMemo(
    () => ({
      theme,
      isDarkTheme,
      toggleTheme,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
