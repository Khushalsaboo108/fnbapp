import React from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {SelectChatsButtonIcon} from '../../assets/images';

interface selectChatButtonProps {
  onPress: () => void;
}

const SelectChatsButton = ({onPress}: selectChatButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          {backgroundColor: theme.colors.neutralLight},
        ]}
        onPress={onPress}>
        <ThemedView>
          <Image
            style={styles.filterButtonImage}
            resizeMode="contain"
            source={SelectChatsButtonIcon}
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

export default SelectChatsButton;
