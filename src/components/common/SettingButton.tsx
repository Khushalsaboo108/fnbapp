import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
interface settingButtonProps {
  onPress: () => void;
}

const SettingButton = ({onPress}: settingButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView>
      <TouchableOpacity
        style={[styles.settingButton, {backgroundColor: theme.colors.surface}]}
        onPress={onPress}>
        <ThemedView>
          <Icon name="settings" size={22} color={theme.colors.primary} />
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

export default SettingButton;
