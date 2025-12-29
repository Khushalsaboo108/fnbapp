import React from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {FilterButtonIcon} from '../../assets/images';

interface filterButtonProps {
  onPress: () => void;
}

const FilterButton = ({onPress}: filterButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={[styles.filterButton, {backgroundColor: theme.colors.surface}]}
        onPress={onPress}>
        <ThemedView>
          <Image
            style={styles.filterButtonImage}
            resizeMode="contain"
            source={FilterButtonIcon}
          />
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    // marginTop: 32,
    // marginRight: 32,
  },
  filterButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
    height: 48,
    borderRadius: 50,
    elevation: 2,
  },
  filterButtonImage: {
    width: 24,
    height: 24,
  },
});

export default FilterButton;
