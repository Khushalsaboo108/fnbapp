import React from 'react';
import ThemedView from '../themed/ThemedView';
import {Image, StyleSheet} from 'react-native';
import CustomButton from '../common/Button';
import {IntroBg5, Lines12, Lines51, Lines52} from '../../assets/images';
import {useTranslation} from 'react-i18next';

const Slide5 = ({onDone}: {onDone: () => void}) => {
  const {t} = useTranslation('onboarding');

  return (
    <ThemedView style={styles.slide}>
      <Image source={IntroBg5} style={styles.introBg} />
      <ThemedView style={styles.line1}>
        <Image style={styles.image1} source={Lines51} />
      </ThemedView>
      <ThemedView style={styles.buttonContainer}>
        <CustomButton
          onPress={onDone}
          variant="filled"
          title={t('letsContinue')}
        />
      </ThemedView>
      <ThemedView style={styles.line2}>
        <Image style={styles.image2} source={Lines12} />
      </ThemedView>
      <ThemedView style={styles.line3}>
        <Image style={styles.image3} source={Lines52} />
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
  introBg: {
    width: '80%',
    height: 350,
    objectFit: 'contain',
    marginBottom: 32,
  },
  buttonContainer: {
    width: '90%',
  },
  line1: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    width: '50%',
    height: '36%',
  },
  image1: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '6/5',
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
    height: '26%',
  },
  image3: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    aspectRatio: '4/2',
  },
});

export default Slide5;
