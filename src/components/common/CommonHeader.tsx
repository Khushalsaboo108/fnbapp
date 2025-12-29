import React from 'react';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import {StyleSheet} from 'react-native';
import BackButton from '../buttons/BackButton';
import {useNavigation} from '@react-navigation/native';
import ThemedSafeArea from '../themed/ThemedSafeArea';

type TProps = {
  variant?: 'default' | 'extended';
  hideBackButton?: boolean;
  headerText?: string | React.ReactNode;
  rightButton?: React.ReactNode;
  extraContent?: React.ReactNode;
  onBackPress?: () => void;
  styleOverrides?: {
    headerContainer?: object;
    headerText?: object;
  };
};

const CommonHeader = ({
  variant = 'default',
  hideBackButton,
  headerText,
  rightButton,
  extraContent,
  onBackPress,
  styleOverrides,
}: TProps) => {
  const {theme} = useAppTheme();
  const navigation = useNavigation();

  return (
    <ThemedSafeArea
      style={[
        styles.mainContainer,
        {backgroundColor: theme.colors.neutralLight},
        variant === 'extended' && styles.extendedHeaderContainer,
      ]}
      edges={['top']}>
      <ThemedView
        style={[styles.headerContainer, styleOverrides?.headerContainer]}>
        {variant === 'extended' ? (
          <>
            <ThemedView style={styles.leftContainer}>
              <ThemedView style={styles.locationTitleContainer}>
                {extraContent}
                <ThemedText
                  lightColor={theme.colors.neutralDark}
                  style={styles.extendedHeaderText}>
                  {headerText}
                </ThemedText>
              </ThemedView>
            </ThemedView>
            <ThemedView style={styles.rightContainer}>{rightButton}</ThemedView>
          </>
        ) : (
          <>
            {!hideBackButton && (
              <BackButton
                onPress={onBackPress ?? (() => navigation.goBack())}
              />
            )}
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={[
                styles.headerText,
                hideBackButton && styles.headerLeftMargin,
                styleOverrides?.headerText,
              ]}>
              {headerText}
            </ThemedText>
            {rightButton ? (
              rightButton
            ) : (
              <ThemedView style={styles.placeholder} />
            )}
          </>
        )}
      </ThemedView>
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    borderBottomEndRadius: 25,
    borderBottomStartRadius: 25,
    flex: 0,
    paddingVertical: 10,
  },
  extendedHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContainer: {
    width: '90%',
    marginHorizontal: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationTitleContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  extendedHeaderText: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerText: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
  },
  placeholder: {
    marginRight: 48,
  },
  headerLeftMargin: {},
});

export default CommonHeader;
