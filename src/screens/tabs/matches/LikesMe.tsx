import React, {useCallback, useState, useMemo} from 'react';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedText from '../../../components/themed/ThemedText';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {
  Dimensions,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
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

const LikesMe = ({navigation}: {navigation: NavigationProp<ParamListBase>}) => {
  const {theme} = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [likeId, setLikeId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {data: likedMe, mutate: fetchData} = useSWR(
    SwrConf.Likes.likedMe.key,
    SwrConf.Likes.likedMe.fetcher,
    SwrConf.Likes.likedMe.config,
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  }, [fetchData]);

  const handleDelete = async (likeId: string) => {
    try {
      const response = await LikeApiService.deleteLike(likeId);
      if (response.message) {
        showToast('success', response.message);
        response.message && setVisible(false);

        mutate(SwrConf.Likes.likedMe.key, async (currentLikes: any) => {
          return {
            ...currentLikes,
            data: currentLikes.data.filter((like: any) => like._id !== likeId),
          };
        });
      }
    } catch (error) {
      throw error;
    }
  };

  const confirmDelete = (likeId: string) => {
    setLikeId(likeId);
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
        Likes Me{'  '}
        <ThemedText lightColor={theme.colors.secondary}>
          {likedMe?.data?.length || 0}
        </ThemedText>
      </ThemedText>
      <FlatList
        keyExtractor={item => item._id}
        data={likedMe?.data || []}
        renderItem={({item}) => (
          <MatchesCard
            data={item.userId}
            name={item.userId.firstName}
            userId={item.userId._id}
            age={calculateAge(item.userId.dateOfBirth)}
            coordinates={item.userId.locations[0]?.coordinates}
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
            handleDelete={() => confirmDelete(item._id)}
            hideDeleteIcon={true}
            navigation={navigation}
          />
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.contentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={refreshing && !!likedMe?.data?.length}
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
        title="Are you sure you want to delete this Like?"
        onSubmit={() => handleDelete(likeId)}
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

export default LikesMe;