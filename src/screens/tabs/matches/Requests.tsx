import React, {useCallback, useState, useMemo} from 'react';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedText from '../../../components/themed/ThemedText';
import {Dimensions, Platform, RefreshControl, StyleSheet} from 'react-native';
import {useAppTheme} from '../../../contexts/ThemeContext';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import {ThumbApiService} from '../../../services/thumb-api.service';
import {calculateAge, showToast} from '../../../utils/functions';
import {FlatList} from 'react-native-gesture-handler';
import MatchesCard from '../../../components/MatchesCard';
import CustomModal from '../../../components/common/Modal';
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
} from '@react-navigation/native';

const {width: screenWidth} = Dimensions.get('window');
const SPACING = 12;
const TABLET_BREAKPOINT = 768;

const Requests = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {data: sentRequests = [], mutate: fetchData} = useSWR(
    SwrConf.SentRequests.list.key(),
    SwrConf.SentRequests.list.fetcher,
    SwrConf.SentRequests.list.config,
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  }, [fetchData]);

  const handleCancelRequest = async (targetUserId: string) => {
    setVisible(false);
    const previousData = sentRequests;
    mutate(
      SwrConf.SentRequests.list.key(),
      previousData.filter(request => request._id !== targetUserId),
      false,
    );
    try {
      const response = await ThumbApiService.removeConnection(targetUserId);
      if (response.message) {
        showToast('success', response.message);
      }
      mutate(SwrConf.SentRequests.list.key());
    } catch (error) {
      console.error('Cancel request failed:', error);
      showToast('error', 'Failed to cancel request.');
      mutate(SwrConf.SentRequests.list.key(), previousData, false);
    }
  };

  const confirmCancelRequest = (targetUserId: string) => {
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
        Requested Connections{'  '}
        <ThemedText lightColor={theme.colors.secondary}>
          {sentRequests.length}
        </ThemedText>
      </ThemedText>
      <FlatList
        keyExtractor={item => item._id}
        data={sentRequests}
        renderItem={({item}) => (
          <MatchesCard
            data={item}
            name={item.firstName}
            userId={item._id}
            age={calculateAge(item.dateOfBirth)}
            coordinates={item.locations?.[0]?.coordinates}
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
            handleDelete={() => {}} 
            hideDeleteIcon={true} 
            showCancelRequest={true} 
            handleCancelRequest={() => confirmCancelRequest(item._id)}
            hideFlowerIcon={true}
            navigation={navigation}
          />
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.contentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={refreshing && sentRequests.length > 0}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <ThemedText
            style={[styles.errorMessage, {color: theme.colors.placeholder}]}>
            No requested connections yet
          </ThemedText>
        }
      />
      <CustomModal
        visible={visible}
        setVisible={setVisible}
        title="Are you sure you want to cancel this request?"
        onSubmit={() => handleCancelRequest(targetUserId)}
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

export default Requests;