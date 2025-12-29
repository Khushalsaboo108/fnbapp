import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';

interface BackButtonProps {
  onPress: () => void;
}

const BackButton = ({onPress}: BackButtonProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView>
      <TouchableOpacity
        style={[styles.backButton, {backgroundColor: theme.colors.surface}]}
        onPress={onPress}>
        <ThemedView>
          <Icon
            name="chevron-small-left"
            size={32}
            color={theme.colors.primary}
          />
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
    height: 48,
    borderRadius: 50,
    elevation: 2,
  },
});

export default BackButton;
