import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Switch,
  Image,
  ImageSourcePropType,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedView from '../themed/ThemedView';

type TSettingOptionProps = {
  type?: string;
  title: string;
  image?: ImageSourcePropType;
  iconName?: string;
  onPress?: () => void;
};

const SettingOption = ({
  type,
  title,
  image,
  iconName,
  onPress,
}: TSettingOptionProps) => {
  const {theme} = useAppTheme();
  const [isEnabled, setIsEnabled] = useState(false);

  const handleToggleSwitch = () => {
    setIsEnabled(!isEnabled);
  };

  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      {image && (
        <ThemedView style={styles.iconContainer}>
          <Image source={image} style={styles.image} />
        </ThemedView>
      )}
      <ThemedText
        lightColor={theme.colors.neutralDark}
        style={[styles.text, !image && styles.textWithoutIcon]}>
        {title}
      </ThemedText>
      {type === 'toggle' ? (
        <Switch
          trackColor={{false: theme.colors.primary, true: theme.colors.primary}}
          thumbColor={theme.colors.neutralLight}
          ios_backgroundColor="#3e3e3e"
          onValueChange={handleToggleSwitch}
          value={isEnabled}
        />
      ) : (
        <View style={styles.sliderContainer}>
          {iconName ? (
            <Icon name={iconName} size={30} color={theme.colors.primary} />
          ) : (
            <Icon
              name="chevron-forward-outline"
              size={20}
              color={theme.colors.primary}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemWithoutImage: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 30,
    marginBottom: 4,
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
  sliderContainer: {
    padding: 5,
  },
});

export default SettingOption;
