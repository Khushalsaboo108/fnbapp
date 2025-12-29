import React, {useCallback, useState, useMemo} from 'react';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedText from '../../../components/themed/ThemedText';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {
  Dimensions,
  FlatList,
  StyleSheet,
  RefreshControl,
  Platform,
} from 'react-native';
import MatchesCard from '../../../components/MatchesCard';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import {ThumbApiService} from '../../../services/thumb-api.service';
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

const Connections = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');

  const {
    data: ConnectionsData,
    isLoading: ConnectionsLoading,
    error,
    mutate: fetchData,
  } = useSWR(
    SwrConf.Connections.get.key,
    async () => {
      try {
        return await SwrConf.Connections.get.fetcher();
      } catch (err: any) {
        if (err?.response?.status === 404) {
          return {data: []};
        }
        throw err;
      }
    },
    SwrConf.Connections.get.config,
  );

  const refreshControl = (
    <RefreshControl refreshing={ConnectionsLoading} onRefresh={fetchData} />
  );

  const handleDelete = async () => {
    try {
      const response = await ThumbApiService.removeConnection(targetUserId);
      const removeThumbResponse = await ThumbApiService.setThumbsUpAndDown({
        targetUserId,
        type: false,
      });
      if (response.message && removeThumbResponse.message) {
        showToast('success', response.message);
        setVisible(false);
        const updatedConnections = ConnectionsData?.data.filter(
          connection => connection._id !== targetUserId,
        );
        mutate(SwrConf.Connections.get.key, {data: updatedConnections}, false);
        fetchData();
      }
    } catch (error) {
      console.error('Error deleting connection:', error);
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
    const cardSize =
      (screenWidth - totalHorizontalSpacing - totalOuterPadding) / numCols;
    return {
      numColumns: numCols,
      cardWidth: cardSize,
      cardHeight: cardSize * 1.3,
    };
  }, [screenWidth]);

  return (
    <ThemedSafeArea style={styles.safeArea} edges={['bottom']}>
      <ThemedText lightColor={theme.colors.neutralDark} style={styles.heading}>
        Connected{'  '}
        <ThemedText lightColor={theme.colors.secondary}>
          {ConnectionsData?.data?.length || 0}
        </ThemedText>
      </ThemedText>
      <FlatList
        keyExtractor={item => item._id}
        data={ConnectionsData?.data}
        renderItem={({item}) => (
          <MatchesCard
            data={item}
            name={item?.firstName}
            userId={item?._id}
            age={calculateAge(item?.dateOfBirth)}
            coordinates={item?.locations[0]?.coordinates}
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
            handleDelete={() => confirmDelete(item._id)}
            hideFlowerIcon={false}
            showCancelRequest={false}
            navigation={navigation}
          />
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.contentContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={refreshControl}
        ListEmptyComponent={
          <ThemedText
            style={[styles.errorMessage, {color: theme.colors.placeholder}]}>
            No connections yet
          </ThemedText>
        }
      />
      <CustomModal
        visible={visible}
        setVisible={setVisible}
        title="Are you sure you want to remove this Connection?"
        onSubmit={handleDelete}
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

export default Connections;
