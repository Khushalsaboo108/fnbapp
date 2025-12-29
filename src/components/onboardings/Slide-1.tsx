import React from 'react';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {Image, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useAppTheme} from '../../contexts/ThemeContext';
import {IntroBg1, Lines11, Lines12, Lines13} from '../../assets/images';
import SkipButton from '../common/SkipButton';

const Slide1 = ({onDone}: {onDone: () => void}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('onboarding');

  return (
    <ThemedView style={styles.slide}>
      <ThemedView style={styles.buttonContainer}>
        <SkipButton onPress={onDone} />
      </ThemedView>
      <Image source={IntroBg1} style={styles.introBg} />
      <ThemedText lightColor={theme.colors.primary} style={styles.title}>
        {t('welcomeToAppName')}
      </ThemedText>
      <ThemedView style={styles.line1}>
        <Image source={Lines11} style={styles.image1} />
      </ThemedView>
      <ThemedView style={styles.line2}>
        <Image style={styles.image2} source={Lines12} />
      </ThemedView>
      <ThemedView style={styles.line3}>
        <Image style={styles.image3} source={Lines13} />
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 35,
    position: 'absolute',
    paddingRight: '5%',
    top: 0,
    right: 0,
    zIndex: 999,
  },
  title: {
    fontSize: 40,
    fontFamily: 'Poppins-ExtraBold',
    lineHeight: 48,
    textAlign: 'center',
    marginBottom: 32,
  },
  introBg: {
    width: '80%',
    height: 350,
    objectFit: 'contain',
  },
  line1: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    width: '50%',
    height: '30%',
  },
  image1: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '6/6',
  },
  line2: {
    position: 'absolute',
    top: '9%',
    right: 0,
    zIndex: -1,
    width: '30%',
    height: '52%',
    alignItems: 'flex-end',
  },
  image2: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '3/8',
  },
  line3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: -1,
    width: '70%',
    height: '20%',
  },
  image3: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '4/2',
  },
});

export default Slide1;
