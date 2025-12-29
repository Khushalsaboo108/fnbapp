import React from 'react';
import {StyleSheet} from 'react-native';
import {Dialog, Portal} from 'react-native-paper';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import {openSettings} from 'react-native-permissions';
import {HandleApiError} from '../../utils/functions';

interface LocationModalProps {
  visible: boolean;
  onDismiss: () => void;
  onCancel?: () => void;
}

const LocationModal: React.FC<LocationModalProps> = ({
  visible,
  onDismiss,
  onCancel,
}) => {
  const {theme} = useAppTheme();

  const handleOpenSettings = async () => {
    try {
      await openSettings();
      onDismiss();
    } catch (error) {
      HandleApiError(error);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onDismiss();
  };

  return (
    <Portal>
      <Dialog
        style={[styles.dialog, {backgroundColor: theme.colors.neutralLight}]}
        visible={visible}
        onDismiss={onDismiss}>
        <Dialog.Title style={styles.dialogTitle}>
          Permission Required
        </Dialog.Title>
        <Dialog.Content style={styles.dialogContent}>
          <ThemedText
            lightColor={theme.colors.neutralDark}
            style={styles.dialogContentText}>
            Location access is required to use core features of the app, such as
            viewing nearby users and entertainers. Please enable location in your
            settings to continue.
          </ThemedText>
        </Dialog.Content>
        <Dialog.Actions style={styles.dialogActionContainer}>
          <ThemedText
            lightColor={theme.colors.primary}
            style={styles.dialogActionText}
            onPress={handleCancel}>
            Cancel
          </ThemedText>
          <ThemedText
            lightColor={theme.colors.primary}
            style={styles.dialogActionText}
            onPress={handleOpenSettings}>
            Open Settings
          </ThemedText>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 25,
    elevation: 5,
  },
  dialogTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Medium',
  },
  dialogContent: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  dialogContentText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    textAlign: 'left',
  },
  dialogActionContainer: {
    gap: 12,
  },
  dialogActionText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
});

export default LocationModal;