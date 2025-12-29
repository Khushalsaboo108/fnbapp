import React from 'react';
import {Image, StyleSheet, TouchableOpacity} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {LiveButtonEnabledIcon} from '../../assets/images';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';

const GoLiveButton = ({onPress}: {onPress: () => void}) => {
  const {theme} = useAppTheme();
  const {data: entertainingStatus} = useSWR(
    SwrConf.Entertaining.get.key,
    SwrConf.Entertaining.get.fetcher,
    SwrConf.Entertaining.get.config,
  );

  const isLive = !!entertainingStatus?.data;

  const handlePress = async () => {
    onPress();
    await mutate(SwrConf.Entertaining.get.key);
  };

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          {backgroundColor: isLive ? theme.colors.success : theme.colors.primary},
        ]}
        onPress={handlePress}>
        <ThemedView>
          <Image
            style={styles.filterButtonImage}
            resizeMode="contain"
            source={LiveButtonEnabledIcon}
          />
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {},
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

export default GoLiveButton;
