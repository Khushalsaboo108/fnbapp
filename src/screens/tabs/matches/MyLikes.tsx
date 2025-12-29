import React, {useCallback, useState, useMemo} from 'react';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedText from '../../../components/themed/ThemedText';
import {SwrConf} from '../../../configs/swr-fetcher';
import useSWR, {mutate} from 'swr';
import {
  Dimensions,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import {useAppTheme} from '../../../contexts/ThemeContext';
import MatchesCard from '../../../components/MatchesCard';
import {LikeApiService} from '../../../services/like-api.service';
import {calculateAge, showToast} from '../../../utils/functions';
import CustomModal from '../../../components/common/Modal';
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
} from '@react-navigation/native';

const {width: screenWidth} = Dimensions.get('window');
const SPACING = 12;
const TABLET_BREAKPOINT = 768;

const MyLikes = ({navigation}: {navigation: NavigationProp<ParamListBase>}) => {
  const {theme} = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {data: myLikes, mutate: fetchData} = useSWR(
    SwrConf.Likes.likedByMe.key,
    SwrConf.Likes.likedByMe.fetcher,
    SwrConf.Likes.likedByMe.config,
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  }, [fetchData]);

  const handleDelete = async (targetUserId: string) => {
    try {
      console.log(`Deleting like for targetUserId: ${targetUserId}`);
      const response = await LikeApiService.deleteLike(targetUserId);

      if (response.message) {
        showToast('success', response.message);
        setVisible(false);

        mutate(
          SwrConf.Likes.likedByMe.key,
          (currentLikes: any) => {
            if (!currentLikes || !currentLikes.data) return {data: []};
            return {
              ...currentLikes,
              data: currentLikes.data.filter(
                (like: any) => like.targetUserId._id !== targetUserId,
              ),
            };
          },
          false,
        );

        mutate(
          SwrConf.User.getUserById(targetUserId).key,
          (profile: any) => {
            if (!profile) return null;
            return {...profile, isLiked: false};
          },
          false,
        );
      }
    } catch (error) {
      console.error(
        `Error deleting like for targetUserId ${targetUserId}:`,
        error,
      );
      showToast('error', 'Failed to delete like.');
    }
  };

  const confirmDelete = (targetUserId: string) => {
    setTargetUserId(targetUserId);
    setVisible(true);
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );
  
  const {numColumns, cardWidth, cardHeight} = useMemo(() => {
    const isTablet = screenWidth >= TABLET_BREAKPOINT;
    const numCols = isTablet ? 3 : 2;
    const totalHorizontalSpacing = SPACING * (numCols - 1);
    const totalOuterPadding = SPACING * 2;
    const cardSize = (screenWidth - totalHorizontalSpacing - totalOuterPadding) / numCols;
    return {
      numColumns: numCols,
      cardWidth: cardSize,
      cardHeight: cardSize * 1.3,
    };
  }, [screenWidth]);

  return (
    <ThemedSafeArea style={styles.safeArea} edges={['bottom']}>
      <ThemedText lightColor={theme.colors.neutralDark} style={styles.heading}>
        Your Likes{'  '}
        <ThemedText lightColor={theme.colors.secondary}>
          {myLikes?.data?.length || 0}
        </ThemedText>
      </ThemedText>
      <FlatList
        keyExtractor={item => item._id}
        data={myLikes?.data || []}
        renderItem={({item}) => (
          <MatchesCard
            data={item?.targetUserId}
            name={item.targetUserId?.firstName}
            userId={item.targetUserId?._id}
            age={calculateAge(item.targetUserId?.dateOfBirth)}
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
            handleDelete={() => confirmDelete(item.targetUserId?._id)}
            coordinates={
              item.targetUserId?.locations?.[0]?.coordinates ?? {
                latitude: 0,
                longitude: 0,
              }
            }
            navigation={navigation}
          />
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.contentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={refreshing && !!myLikes?.data?.length}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <ThemedText
            style={[styles.errorMessage, {color: theme.colors.placeholder}]}>
            No likes yet
          </ThemedText>
        }
      />
      <CustomModal
        visible={visible}
        setVisible={setVisible}
        title="Are you sure you want to delete this?"
        onSubmit={() => handleDelete(targetUserId)}
      />
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingBottom: Platform.OS === 'ios' ? 40 : 0,
  },
  heading: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    marginBottom: 10,
    marginTop: 10,
    paddingHorizontal: 12,
  },
  contentContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorMessage: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default MyLikes;