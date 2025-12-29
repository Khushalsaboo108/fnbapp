import React from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedView from './themed/ThemedView';
import {TCombinedImage, TImageFileData} from '../types/image.type';

interface PhotosContainerProps {
  photos: (TCombinedImage | null)[];
  onImagePick: React.Dispatch<React.SetStateAction<number | undefined>>;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  userProfileImage: string | TCombinedImage | null | undefined;
  setRemoveOptionDisabled?: React.Dispatch<React.SetStateAction<boolean>>;
  setProfilePictureSelected?: React.Dispatch<React.SetStateAction<boolean>>;
}

const PhotosContainer = ({
  photos,
  onImagePick,
  setVisible,
  userProfileImage,
  setRemoveOptionDisabled,
  setProfilePictureSelected,
}: PhotosContainerProps) => {
  const {theme} = useAppTheme();

  const renderImageBox = (index: number) => {
    const isPhotoAvailable = photos[index] !== null && !!photos[index]?.path;

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.imageBox,
          {
            borderColor: theme.colors.primary,
            backgroundColor: theme.colors.neutralLight,
          },
          isPhotoAvailable ? styles.filledImageBox : {},
        ]}
        onPress={() => {
          onImagePick(index);
          setVisible(true);
          setRemoveOptionDisabled?.(!isPhotoAvailable);
        }}>
        {isPhotoAvailable ? (
          <Image source={{uri: photos[index]?.path}} style={styles.image} />
        ) : (
          <ThemedView style={styles.plusContainer}>
            <Icon name="pluscircle" color={theme.colors.primary} size={28} />
          </ThemedView>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.photosContainer}>
      <ThemedView style={styles.row}>
        {renderImageBox(0)}
        {renderImageBox(1)}
        {renderImageBox(2)}
      </ThemedView>
      <ThemedView style={[styles.row, styles.middleRow]}>
        <TouchableOpacity
          key={'Profile Image'}
          style={[
            styles.imageBox,
            {
              borderColor: theme.colors.primary,
              backgroundColor: theme.colors.neutralLight,
            },
            styles.largeImageBox,
            userProfileImage ? styles.filledImageBox : {},
          ]}
          onPress={() => {
            setProfilePictureSelected?.(true);
            setVisible(true);
            setRemoveOptionDisabled?.(!userProfileImage);
          }}>
          {userProfileImage ? (
            <Image
              source={{
                uri:
                  typeof userProfileImage === 'string'
                    ? userProfileImage
                    : userProfileImage.path,
              }}
              style={styles.image}
            />
          ) : (
            <ThemedView style={styles.plusContainer}>
              <Icon name="pluscircle" color={theme.colors.primary} size={28} />
            </ThemedView>
          )}
        </TouchableOpacity>
        <ThemedView style={styles.column}>
          {renderImageBox(3)}
          {renderImageBox(4)}
        </ThemedView>
      </ThemedView>
      <ThemedView style={styles.row}>
        {renderImageBox(5)}
        {renderImageBox(6)}
        {renderImageBox(7)}
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  photosContainer: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  middleRow: {
    marginVertical: '5%',
  },
  column: {
    width: '100%',
    justifyContent: 'space-between',
  },
  imageBox: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeImageBox: {
    width: '65%',
    marginRight: '5%',
  },
  filledImageBox: {
    borderWidth: 0,
  },
  plusContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
});

export default PhotosContainer;