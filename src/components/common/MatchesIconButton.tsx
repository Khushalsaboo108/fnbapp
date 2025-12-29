import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  ImageSourcePropType,
} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';

type TProps = {
  icon: ImageSourcePropType;
  image: ImageSourcePropType;
  title: string;
  focused: boolean;
};

const MatchesIconButton = ({icon, image, title, focused}: TProps) => {
  const {theme} = useAppTheme();

  return (
    <TouchableOpacity style={styles.container}>
      <ThemedView
        style={[styles.imageBorder, {borderColor: theme.colors.primary}]}>
        <ImageBackground
          style={styles.background}
          source={image}
          imageStyle={[styles.backgroundImage, !focused && styles.greyScale]}>
          <ThemedView style={styles.overlay}>
            <Image source={icon} style={styles.icon} />
          </ThemedView>
        </ImageBackground>
      </ThemedView>
      <ThemedText style={[styles.textStyle, {color: theme.colors.neutralDark}]}>
        {title}
      </ThemedText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
    alignItems: 'center',
  },
  countTextContainer: {
    flexDirection: 'row',
    gap: 3,
  },
  textStyle: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    textAlign: 'center',
  },
  countStyle: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  imageBorder: {
    borderWidth: 2,
    borderRadius: 100,
    width: 74,
    height: 74,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  background: {
    width: 64,
    height: 64,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greyScale: {
    position: 'absolute',
    opacity: 0.3,
  },
  backgroundImage: {
    borderRadius: 100,
  },
  overlay: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
});

export default MatchesIconButton;
