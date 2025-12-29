import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, Easing} from 'react-native';
import {Dialog, Portal} from 'react-native-paper';
import {CommonFlowerIcon} from '../assets/images';

const LoadingDialog = ({
  visible,
  showImage = true,
}: {
  visible: boolean;
  showImage?: boolean;
}) => {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    if (visible) {
      animation = Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 6000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      animation.start();
    } else {
      rotation.stopAnimation();
      rotation.setValue(0);
    }

    return () => {
      if (animation) {
        animation.stop();
      }
    };
  }, [visible, rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Portal>
      <Dialog visible={visible} style={[styles.container]}>
        {showImage && (
          <Animated.Image
            source={CommonFlowerIcon}
            style={[styles.image, {transform: [{rotate}]}]}
          />
        )}
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    shadowColor: 'transparent',
  },
  image: {
    aspectRatio: 1,
    margin: 'auto',
    marginBottom: 52,
  },
});

export default LoadingDialog;
