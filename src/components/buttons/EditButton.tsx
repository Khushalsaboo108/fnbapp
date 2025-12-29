import React from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {EditButtonIcon} from '../../assets/images';

interface editButtonProps {
  onPress: () => void;
}

const EditButton = ({onPress}: editButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={[styles.editButton, {backgroundColor: theme.colors.lightGrey}]}
        onPress={onPress}>
        <ThemedView>
          <Image
            style={styles.editButtonImage}
            resizeMode="contain"
            source={EditButtonIcon}
          />
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: -32,
    width: '92%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  editButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 60,
    borderRadius: 50,
    elevation: 2,
  },
  editButtonImage: {
    width: 30,
    height: 30,
  },
});

export default EditButton;
