import React from 'react';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {Image, StyleSheet} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {IntroBg3, Lines31, Lines32, Lines33} from '../../assets/images';
import SkipButton from '../common/SkipButton';

const Slide3 = ({onDone}: {onDone: () => void}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('onboarding');

  return (
    <ThemedView style={styles.slide}>
      <ThemedView style={styles.buttonContainer}>
        <SkipButton onPress={onDone} />
      </ThemedView>
      <Image source={IntroBg3} style={styles.introBg} />
      <ThemedText lightColor={theme.colors.primary} style={styles.text}>
        {t('desc2')}
      </ThemedText>
      <ThemedView style={styles.line1}>
        <Image style={styles.image1} source={Lines31} />
      </ThemedView>
      <ThemedView style={styles.line2}>
        <Image style={styles.image2} source={Lines32} />
      </ThemedView>
      <ThemedView style={styles.line3}>
        <Image style={styles.image3} source={Lines33} />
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
    marginTop: 32,
    marginBottom: 56,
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
    width: '40%',
    height: '40%',
    alignItems: 'flex-end',
  },
  image1: {
    width: '100%',
    height: '100%',
    aspectRatio: '4.5/8',
    objectFit: 'cover',
  },
  line2: {
    position: 'absolute',
    top: '28%',
    left: 0,
    zIndex: -1,
    width: '30%',
    height: '60%',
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
    width: '70%',
    height: '35%',
    alignItems: 'flex-end',
  },
  image3: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '6/7',
  },
});

export default Slide3;
