import React from 'react';
import {
  View,
  StyleSheet,
  Switch,
  Image,
  ImageSourcePropType,
} from 'react-native';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';

interface ToggleProps {
  isEnabled: boolean;
  text: string;
  toggleSwitch: () => void;
  image?: ImageSourcePropType;
}

const ToggleSwitch: React.FC<ToggleProps> = ({
  isEnabled,
  text,
  toggleSwitch,
  image,
}) => {
  const {theme} = useAppTheme();
  return (
    <View style={[styles.item, !image && styles.itemWithoutImage]}>
      {image && (
        <View style={styles.iconContainer}>
          <Image source={image} style={styles.image} />
        </View>
      )}
      <ThemedText
        lightColor={theme.colors.neutralDark}
        style={[styles.text, !image && styles.textWithoutIcon]}>
        {text}
      </ThemedText>
      <Switch
        trackColor={{false: theme.colors.primary, true: theme.colors.primary}}
        thumbColor={theme.colors.neutralLight}
        ios_backgroundColor="#3e3e3e"
        onValueChange={toggleSwitch}
        value={isEnabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  itemWithoutImage: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 30,
  },
  image: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  text: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'Poppins-Medium',
  },
  textWithoutIcon: {
    fontSize: 18,
  },
});

export default ToggleSwitch;
