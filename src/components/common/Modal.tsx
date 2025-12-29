import React from 'react';
import {Image, StyleSheet, TouchableOpacity} from 'react-native';
import {Dialog, Portal, Button} from 'react-native-paper';
import {useAppTheme} from '../../contexts/ThemeContext';
import {CloseIcon} from '../../assets/images';

const CustomModal = ({
  visible,
  setVisible,
  title,
  onSubmit,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  onSubmit: () => void;
}) => {
  const {theme} = useAppTheme();

  const onDismiss = () => setVisible(false);
  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onDismiss}
        style={[
          styles.container,
          {backgroundColor: theme.colors.neutralLight},
        ]}>
        <TouchableOpacity style={styles.closeButton} onPress={onDismiss}>
          <Image source={CloseIcon} style={styles.close} />
        </TouchableOpacity>
        <Dialog.Title style={styles.title}>{title}</Dialog.Title>
        <Dialog.Actions style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={onDismiss}
            labelStyle={[
              styles.buttonLabels,
              {
                color: theme.colors.primary,
              },
            ]}
            style={[styles.buttons, {borderColor: theme.colors.primary}]}>
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={onSubmit}
            labelStyle={[
              styles.buttonLabels,
              {
                color: theme.colors.neutralLight,
              },
            ]}
            style={[styles.buttons, {backgroundColor: theme.colors.primary}]}>
            Yes
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 25,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: -8,
    right: 20,
  },
  close: {
    width: 24,
    height: 24,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    lineHeight: 24,
    marginTop: 32,
    marginRight: 48,
  },
  actionButtons: {
    gap: 12,
    marginTop: 12,
  },
  buttons: {
    height: 48,
    minWidth: 100,
    paddingHorizontal: 8,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonLabels: {
    fontSize: 20,
    fontFamily: 'Poppins-Medium',
    lineHeight: 24,
  },
});

export default CustomModal;
