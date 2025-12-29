import React from 'react';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {Image, StyleSheet} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {IntroBg4, Lines41, Lines42, Lines43} from '../../assets/images';
import SkipButton from '../common/SkipButton';

const Slide4 = ({onDone}: {onDone: () => void}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('onboarding');

  return (
    <ThemedView style={styles.slide}>
      <ThemedView style={styles.buttonContainer}>
        <SkipButton onPress={onDone} />
      </ThemedView>
      <Image source={IntroBg4} style={styles.introBg} />
      <ThemedText lightColor={theme.colors.primary} style={styles.text}>
        {t('desc3')}
      </ThemedText>
      <ThemedView style={styles.line1}>
        <Image style={styles.image1} source={Lines41} />
      </ThemedView>
      <ThemedView style={styles.line2}>
        <Image style={styles.image2} source={Lines42} />
      </ThemedView>
      <ThemedView style={styles.line3}>
        <Image style={styles.image3} source={Lines43} />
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
  text: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
    width: '90%',
    marginTop: 24,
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
    right: 0,
    zIndex: -1,
    width: '70%',
    height: '20%',
    alignItems: 'flex-end',
  },
  image1: {
    width: '100%',
    height: '100%',
    aspectRatio: '7/3',
    objectFit: 'cover',
  },
  line2: {
    position: 'absolute',
    top: '30%',
    left: 0,
    zIndex: -1,
    width: '30%',
    height: '58%',
    alignItems: 'flex-start',
  },
  image2: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    aspectRatio: '3/9',
  },
  line3: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    zIndex: -1,
    width: '60%',
    height: '25%',
    alignItems: 'flex-end',
  },
  image3: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '8/5.5',
  },
});

export default Slide4;
