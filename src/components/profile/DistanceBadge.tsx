import React from 'react';
import {StyleProp, StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';
import {LocationIcon} from '../../assets/images';
import {Icon} from 'react-native-paper';
import ThemedText from '../themed/ThemedText';

const DistanceBadge = ({
  distance,
  style,
}: {
  distance?: string | number;
  style?: StyleProp<ViewStyle>;
}) => {
  const {theme} = useAppTheme();

  return (
    <TouchableOpacity
      style={[
        styles.distanceContainer,
        {backgroundColor: theme.colors.neutralLight},
        style,
      ]}>
      <Icon source={LocationIcon} size={16} />
      <ThemedText lightColor={theme.colors.text} style={styles.distanceText}>
        {' '}
        {distance}
      </ThemedText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  distanceContainer: {
    height: 30,
    borderRadius: 5,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    paddingHorizontal: 8,
  },
  distanceText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    marginTop: 2,
  },
});

export default DistanceBadge;
