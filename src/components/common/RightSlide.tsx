import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';

interface RightSlideProps {
  iconName?: string;
  text: string;
  onPress?: () => void;
  image?: ImageSourcePropType;
}

const RightSlide: React.FC<RightSlideProps> = ({
  iconName,
  text,
  onPress,
  image,
}) => {
  const {theme} = useAppTheme();

  return (
    <TouchableOpacity
      style={[styles.item, !iconName && styles.itemWithoutIcon]}
      onPress={onPress}>
      {image && (
        <View style={styles.iconContainer}>
          <Image source={image} style={styles.image} />
        </View>
      )}
      <ThemedText
        lightColor={theme.colors.neutralDark}
        style={[styles.text, !iconName && styles.textWithoutIcon]}>
        {text}
      </ThemedText>
      <Icon name="chevron-forward-outline" size={20} color="#FF6F61" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  itemWithoutIcon: {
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

export default RightSlide;
