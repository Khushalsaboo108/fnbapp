import React, {useState} from 'react';
import {
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import useSWR, {mutate} from 'swr';
import CommonHeader from '../components/common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedSafeArea from '../components/themed/ThemedSafeArea';
import ThemedView from '../components/themed/ThemedView';
import ThemedText from '../components/themed/ThemedText';
import {SwrConf} from '../configs/swr-fetcher';
import {BlockApiService} from '../services/block-api.service';
import {showToast, HandleApiError} from '../utils/functions';
import {Icon} from 'react-native-paper';
import {DummyProfileIcon} from '../assets/images';

interface User {
  _id: string;
  id?: string;
  firstName: string;
  lastName: string;
  profilePictures?: {
    public_id: string;
    secure_url: string;
  };
}

interface BlockedUser {
  connectionId: string;
  user: User;
  blockedAt: string;
}

const BlockedUsersScreen: React.FC = () => {
  const {theme} = useAppTheme();
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  const {
    data: blockedUsers,
    isLoading,
    error,
    isValidating,
  } = useSWR<{
    data: BlockedUser[];
    success: boolean;
    message: string;
  }>(
    SwrConf.Block.list.key,
    SwrConf.Block.list.fetcher,
    SwrConf.Block.list.config,
  );

  // console.log('Blocked Users API response:', blockedUsers);
  // blockedUsers?.data?.forEach((item: BlockedUser, i: number) =>
  //   console.log(`User ${i + 1}:`, item.user),
  // );

  const handleUnblock = async (targetUserId: string) => {
    try {
      setUnblockingId(targetUserId);
      await BlockApiService.unblockUser(targetUserId);
      showToast('success', 'User unblocked successfully');
      await mutate(SwrConf.Block.list.key);
    } catch (error) {
      HandleApiError(error);
    } finally {
      setUnblockingId(null);
    }
  };

  const onRefresh = async () => {
    await mutate(SwrConf.Block.list.key, null, {revalidate: true});
  };

  const renderBlockedUser = ({item}: {item: BlockedUser}) => {
    const user = item.user;
    const isUnblocking = unblockingId === user._id;

    const profileUri = user.profilePictures?.secure_url || DummyProfileIcon;

    return (
      <ThemedView
        style={[styles.userRow, {borderColor: theme.colors.disabled}]}>
        <ThemedView style={styles.userInfo}>
          <Image
            source={
              typeof profileUri === 'string' ? {uri: profileUri} : profileUri
            }
            style={styles.avatar}
          />
          <ThemedView style={styles.userDetails}>
            <ThemedText style={styles.userName}>
              {user.firstName} {user.lastName}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <TouchableOpacity
          style={[
            styles.unblockButton,
            {
              backgroundColor: isUnblocking
                ? theme.colors.disabled
                : theme.colors.primary,
            },
          ]}
          onPress={() => handleUnblock(user._id)}
          disabled={isUnblocking}>
          {isUnblocking ? (
            <ActivityIndicator size="small" color={theme.colors.neutralLight} />
          ) : (
            <ThemedText
              style={styles.unblockButtonText}
              lightColor={theme.colors.neutralLight}>
              Unblock
            </ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
    );
  };

  const showLoading = isLoading || isValidating;

  if (showLoading && !blockedUsers) {
    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Blocked Users" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedView style={styles.centerContent}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </ThemedView>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Blocked Users" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedText style={styles.errorText} lightColor={theme.colors.placeholder}>
            No blocked users yet.
          </ThemedText>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  if (!blockedUsers?.data || blockedUsers.data.length === 0) {
    if (showLoading) {
      return (
        <ThemedView style={styles.root} lightColor={theme.colors.background}>
          <CommonHeader headerText="Blocked Users" />
          <ThemedSafeArea edges={['bottom']} style={styles.container}>
            <ThemedView style={styles.centerContent}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </ThemedView>
          </ThemedSafeArea>
        </ThemedView>
      );
    }

    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Blocked Users" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedView style={styles.emptyState}>
            <Icon
              source="block-helper"
              size={64}
              color={theme.colors.disabled}
            />
            <ThemedText style={styles.emptyText} lightColor={theme.colors.grey}>
              No blocked users
            </ThemedText>
            <ThemedText
              style={styles.emptySubtext}
              lightColor={theme.colors.disabled}>
              Users you block will appear here
            </ThemedText>
          </ThemedView>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.root} lightColor={theme.colors.background}>
      <CommonHeader headerText="Blocked Users" />
      <ThemedSafeArea edges={['bottom']} style={styles.container}>
        <FlatList
          data={blockedUsers.data}
          keyExtractor={item => item.connectionId}
          renderItem={renderBlockedUser}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={showLoading}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
        />
      </ThemedSafeArea>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  container: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 60 : 0,
  },
  listContent: {paddingBottom: 20},
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  userInfo: {flexDirection: 'row', alignItems: 'center', flex: 1},
  avatar: {width: 50, height: 50, borderRadius: 25, marginRight: 12},
  userDetails: {flex: 1},
  userName: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 2,
  },
  blockedDate: {fontSize: 12, fontFamily: 'Poppins-Regular'},
  unblockButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unblockButtonText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
  },
  centerContent: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
  },
});

export default BlockedUsersScreen;
