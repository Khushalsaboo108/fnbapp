import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedView from './themed/ThemedView';
import {IVideoStorage, TCombinedVideo} from '../types/video.type';
import Video from 'react-native-video';

const {width: screenWidth} = Dimensions.get('window');
const BOXES_PER_ROW = 3;
const BOX_SPACING = 5;

type TGridItem = TCombinedVideo | null;

interface VideosGridProps {
  videos: (TCombinedVideo | null)[];
  onVideoPick: (index: number) => void;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  gridSize?: number;
  setSelectedVideo?: React.Dispatch<
    React.SetStateAction<IVideoStorage | undefined>
  >;
}

const VideosGrid = ({
  videos = [],
  onVideoPick,
  setVisible,
  gridSize = 1,
  setSelectedVideo,
}: VideosGridProps) => {
  const {theme} = useAppTheme();

  const uploadedVideos = videos.filter(Boolean);
  const data: TGridItem[] = [...uploadedVideos];

  if (data.length < gridSize) {
    data.push(null);
  }

  const availableWidth = screenWidth - BOX_SPACING * 2;
  const fixedBoxSize =
    (availableWidth - BOX_SPACING * (BOXES_PER_ROW - 1)) / BOXES_PER_ROW;

  const renderVideoBox = ({item, index}: {item: TGridItem; index: number}) => {
    const isVideoAvailable = item && (item.secure_url || item.path);

    let actualIndex = index;
    if (!isVideoAvailable) {
      actualIndex = videos.findIndex(vid => vid === null);
      if (actualIndex === -1) {
        actualIndex = videos.length;
      }
    } else {
      actualIndex = videos.findIndex(
        vid =>
          vid &&
          item &&
          'public_id' in vid &&
          'public_id' in item &&
          vid.public_id === item.public_id,
      );
      if (actualIndex === -1) {
        actualIndex = index;
      }
    }

    const boxStyle = isVideoAvailable
      ? styles.filledBox
      : {width: fixedBoxSize, aspectRatio: 1};

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.videoBox,
          {
            borderColor: theme.colors.primary,
            backgroundColor: theme.colors.neutralLight,
            marginBottom: BOX_SPACING,
          },
          boxStyle,
          isVideoAvailable && styles.videoBoxOverflow,
        ]}
        onPress={() => {
          onVideoPick(actualIndex);
        }}>
        {isVideoAvailable ? (
          <ThemedView style={styles.videoContainer}>
            <Video
              source={{uri: item.secure_url || item.path}}
              style={styles.video}
              resizeMode="cover"
              paused={true}
              muted={true}
            />
            <ThemedView style={styles.playIconOverlay}>
              <MaterialIcon name="play-circle" color="#FFFFFF" size={40} />
            </ThemedView>
          </ThemedView>
        ) : (
          <ThemedView style={styles.plusContainer}>
            <Icon name="pluscircle" color={theme.colors.primary} size={28} />
          </ThemedView>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.videosContainer}>
      <FlatList
        data={data}
        renderItem={renderVideoBox}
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
  videosContainer: {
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
  videoBox: {
    borderRadius: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: BOX_SPACING / 2,
  },
  videoBoxOverflow: {
    overflow: 'hidden',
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
  videoContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    backgroundColor: '#000',
  },
  playIconOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 15,
  },
});

export default VideosGrid;
