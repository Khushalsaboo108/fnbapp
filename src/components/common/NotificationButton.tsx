import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ThemedView from '../themed/ThemedView';
import { useAppTheme } from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';

interface NotificationButtonProps {
  onPress: () => void;
  newRequestsCount: number;
}

const NotificationButton = ({ onPress, newRequestsCount }: NotificationButtonProps) => {
  const { theme } = useAppTheme();

  return (
    <ThemedView>
      <TouchableOpacity
        style={[styles.notificationButton, { backgroundColor: theme.colors.surface }]}
        onPress={onPress}>
        <ThemedView style={styles.iconContainer}>
          <Icon name="bell" size={22} color={theme.colors.primary} />
          {newRequestsCount > 0 && (
            <ThemedView style={styles.badge}>
              <ThemedView style={styles.badgeContent}>
                <ThemedView style={styles.badgeTextContainer}>
                  <ThemedText style={styles.badgeText}>
                    <ThemedText style={styles.text}>{newRequestsCount}</ThemedText>
                  </ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>
          )}
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  notificationButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
    height: 48,
    borderRadius: 50,
    elevation: 2,
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 15,
    height: 15,
    borderRadius: 9,
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeTextContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  text: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  }
});

export default NotificationButton;
