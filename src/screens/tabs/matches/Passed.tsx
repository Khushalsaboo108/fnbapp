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

const Passed = ({navigation}: {navigation: NavigationProp<ParamListBase>}) => {
  const {theme} = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {data: PassedData, mutate: fetchData} = useSWR(
    SwrConf.Thumb.paginate().key,
    SwrConf.Thumb.paginate().fetcher,
    SwrConf.Thumb.paginate().config,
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
      const response = await ThumbApiService.removeConnection(targetUserId);
      if (response.message) {
        showToast('success', response.message);
        response.message && setVisible(false);

        mutate(
          SwrConf.Thumb.paginate().key,
          async (currentThumbs: any) => {
            return {
              ...currentThumbs,
              data: currentThumbs.data.filter(
                (connection: any) =>
                  connection.targetUserId._id !== targetUserId,
              ),
            };
          },
          false,
        );
      }
    } catch (error) {
      console.error(
        `Error deleting connection for targetUserId ${targetUserId}:`,
        error,
      );
      showToast('error', 'Failed to delete connection.');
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
        Passed{'  '}
        <ThemedText lightColor={theme.colors.secondary}>
          {PassedData?.data?.length || 0}
        </ThemedText>
      </ThemedText>
      <FlatList
        keyExtractor={item => item._id}
        data={PassedData?.data || []}
        renderItem={({item}) => (
          <MatchesCard
            data={item?.targetUserId}
            name={item.targetUserId?.firstName}
            userId={item.targetUserId?._id}
            age={calculateAge(item.targetUserId?.dateOfBirth)}
            coordinates={item.targetUserId?.locations[0]?.coordinates}
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
            handleDelete={() => confirmDelete(item.targetUserId?._id)}
            hideFlowerIcon={true}
            navigation={navigation}
          />
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.contentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={refreshing && !!PassedData?.data?.length}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <ThemedText
            style={[styles.errorMessage, {color: theme.colors.placeholder}]}>
            No passed connections yet
          </ThemedText>
        }
      />
      <CustomModal
        visible={visible}
        setVisible={setVisible}
        title="Are you sure you want to delete this ?"
        onSubmit={() => handleDelete(targetUserId)}
      />
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    paddingBottom: Platform.OS === 'ios' ? 40 : 0,
    flex: 1,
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

export default Passed;