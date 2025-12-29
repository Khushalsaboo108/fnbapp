import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';

type TDeleteButtonProps = {
  onPress: () => void;
};

const DeleteButton = ({onPress}: TDeleteButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView>
      <TouchableOpacity
        style={[styles.settingButton, {backgroundColor: theme.colors.surface}]}
        onPress={onPress}>
        <ThemedView>
          <Icon name="trash" size={22} color={theme.colors.primary} />
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  settingButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
    height: 48,
    borderRadius: 50,
    elevation: 2,
  },
});

export default DeleteButton;
