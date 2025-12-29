import React from 'react';
import { StyleSheet, TouchableOpacity, Image, Dimensions, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import { useAppTheme } from '../contexts/ThemeContext';
import ThemedView from './themed/ThemedView';
import { IStorage, TCombinedImage } from '../types/image.type';

const { width: screenWidth } = Dimensions.get('window');
const BOXES_PER_ROW = 3;
const BOX_SPACING = 5;

type TGridItem = TCombinedImage | null;

interface PhotosGridProps {
  photos: (TCombinedImage | null)[];
  onImagePick: (index: number) => void;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  gridSize?: number;
  setSelectedImage?: React.Dispatch<React.SetStateAction<IStorage | undefined>>;
}

const PhotosGrid = ({
  photos = [],
  onImagePick,
  setVisible,
  gridSize = 1,
  setSelectedImage,
}: PhotosGridProps) => {
  const { theme } = useAppTheme();

  const uploadedImages = photos.filter(Boolean);
  const data: TGridItem[] = [...uploadedImages];
  
  if (data.length < gridSize) {
    data.push(null);
  }

  const availableWidth = screenWidth - (BOX_SPACING * 2);
  const fixedBoxSize = (availableWidth - (BOX_SPACING * (BOXES_PER_ROW - 1))) / BOXES_PER_ROW;

  const renderPhotoBox = ({ item, index }: { item: TGridItem; index: number }) => {
    const isPhotoAvailable = item && (item.secure_url || item.path);
    
    let actualIndex = index;
    if (!isPhotoAvailable) {
      actualIndex = photos.findIndex(img => img === null);
      if (actualIndex === -1) {
        actualIndex = photos.length;
      }
    } else {
      actualIndex = photos.findIndex(img => 
        img && item && 'public_id' in img && 'public_id' in item && 
        img.public_id === item.public_id
      );
      if (actualIndex === -1) {
        actualIndex = index;
      }
    }

    const boxStyle = isPhotoAvailable ? styles.filledBox : { width: fixedBoxSize, aspectRatio: 1 };

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.imageBox,
          {
            borderColor: theme.colors.primary,
            backgroundColor: theme.colors.neutralLight,
            marginBottom: BOX_SPACING,
          },
          boxStyle,
        ]}
        onPress={() => {
          onImagePick(actualIndex);
        }}
      >
        {isPhotoAvailable ? (
          <Image source={{ uri: item.secure_url || item.path }} style={styles.image} />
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
      <FlatList
        data={data}
        renderItem={renderPhotoBox}
        keyExtractor={(item, index) => item?.public_id || `empty-${index}`}
        numColumns={BOXES_PER_ROW}
        scrollEnabled={false}
        contentContainerStyle={styles.flatListContainer}
        columnWrapperStyle={styles.columnWrapper}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  photosContainer: {
    width: '100%',
    marginBottom: 90,
  },
  flatListContainer: {
    paddingHorizontal: BOX_SPACING,
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    flex: 1,
    marginHorizontal: -BOX_SPACING,
  },
  imageBox: {
    borderRadius: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: BOX_SPACING / 2,
  },
  filledBox: {
    flex: 1,
    aspectRatio: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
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

export default PhotosGrid;