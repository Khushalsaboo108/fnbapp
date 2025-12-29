import React from 'react';
import {StyleSheet} from 'react-native';
import Swiper from 'react-native-swiper';
import ThemedView from './themed/ThemedView';
import Slide1 from './onboardings/Slide-1';
import Slide2 from './onboardings/Slide-2';
import Slide3 from './onboardings/Slide-3';
import Slide4 from './onboardings/Slide-4';
import Slide5 from './onboardings/Slide-5';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {useAppTheme} from '../contexts/ThemeContext';
import {
  useNavigation,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';

const IntroductionScreen = () => {
  const {theme} = useAppTheme();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const onDone = () => navigation.navigate('Register');

  return (
    <ThemedSafeArea lightColor={theme.colors.background}>
      <ThemedView lightColor={theme.colors.background} style={styles.container}>
        <Swiper
          loop={false}
          showsPagination={true}
          dotStyle={styles.sliderDots}
          dotColor={theme.colors.surfaceVariant}
          activeDotStyle={styles.activeSliderDots}
          activeDotColor={theme.colors.primary}>
          <Slide1 onDone={onDone} />
          <Slide2 onDone={onDone} />
          <Slide3 onDone={onDone} />
          <Slide4 onDone={onDone} />
          <Slide5 onDone={onDone} />
        </Swiper>
      </ThemedView>
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderDots: {
    height: 8,
  },
  activeSliderDots: {
    width: 27,
    height: 8,
  },
});

export default IntroductionScreen;
