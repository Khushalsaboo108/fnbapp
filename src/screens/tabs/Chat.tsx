/* eslint-disable react/no-unstable-nested-components */
import React, {useCallback, useEffect, useState} from 'react';
import ThemedView from '../../components/themed/ThemedView';
import ThemedText from '../../components/themed/ThemedText';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import CommonHeader from '../../components/common/CommonHeader';
import Icon from 'react-native-vector-icons/Feather';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import {Checkbox, Divider, TextInput} from 'react-native-paper';
import SkipButton from '../../components/common/SkipButton';
import CustomTextInput from '../../components/common/Input';
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
} from '@react-navigation/native';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import {AlertData, SelectedChats} from '../../types/chat-api.type';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import ChatService from '../../services/chat-api.service';
import CustomModal from '../../components/common/Modal';
import {showToast} from '../../utils/functions';
import {DummyProfileIcon} from '../../assets/images';
import {useSocket} from '../../contexts/SocketContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {NEW_MESSAGE_ALERT} from '../../constants/const';
import {getActiveChatId} from '../../utils/socket';

const HIGHLIGHT_STORAGE_KEY = '@chat_highlights';

const ChatScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const socket = useSocket();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedChats, setSelectedChats] = useState<SelectedChats>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteChatId, setDeleteChatId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [highlightState, setHighlightState] = useState<{
    [chatId: string]: {
      highlighted: boolean;
      unreadCount: number;
      lastMessage?: string;
      lastMessageTimestamp?: number;
    };
  }>({});
  const [isLoadingHighlights, setIsLoadingHighlights] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {data: user} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const {
    data: chatData = [],
    isLoading: chatLoading,
    mutate: fetchData,
  } = useSWR(
    user?._id && !isLoadingHighlights
      ? SwrConf.Chat.list(searchQuery, user._id).key
      : null,
    user?._id && !isLoadingHighlights
      ? SwrConf.Chat.list(searchQuery, user._id).fetcher
      : null,
    SwrConf.Chat.list(searchQuery, user?._id || '').config,
  );

  useEffect(() => {
    const loadHighlightState = async () => {
      try {
        // console.log('Attempting to load highlight state from AsyncStorage...');
        const stored = await AsyncStorage.getItem(HIGHLIGHT_STORAGE_KEY);
        // console.log('Raw stored data:', stored);
        if (stored) {
          const parsed = JSON.parse(stored);
          // console.log('Loaded highlight state from storage:', parsed);
          setHighlightState(parsed);
        } else {
          // console.log('No stored highlight state found');
        }
      } catch (error) {
        console.error('Error loading highlight state:', error);
      } finally {
        setIsLoadingHighlights(false);
      }
    };
    loadHighlightState();
  }, []);

  useEffect(() => {
    if (!isLoadingHighlights) {
      const saveHighlightState = async () => {
        try {
          await AsyncStorage.setItem(
            HIGHLIGHT_STORAGE_KEY,
            JSON.stringify(highlightState),
          );
          // console.log('Saved highlight state to storage:', highlightState);
        } catch (error) {
          console.error('Error saving highlight state:', error);
        }
      };
      const timer = setTimeout(saveHighlightState, 500);
      return () => clearTimeout(timer);
    }
  }, [highlightState, isLoadingHighlights]);

  const mergedChatData = chatData
    .map(chat => {
      const storedHighlight = highlightState[chat._id];
      if (storedHighlight && storedHighlight.highlighted) {
        return {
          ...chat,
          ...storedHighlight,
        };
      }
      return chat;
    })
    .sort((a, b) => {
      // if (a.highlighted && !b.highlighted) return -1;
      // if (!a.highlighted && b.highlighted) return 1;

      const timeA = a.lastMessageTimestamp || 0;
      const timeB = b.lastMessageTimestamp || 0;
      return timeB - timeA;
    });

  useEffect(() => {
    if (socket && user?._id) {
      const handleNewMessageAlert = async (alertData: AlertData) => {
        // console.log('NEW_MESSAGE_ALERT received:', alertData);

        const activeChatId = await getActiveChatId();
        const isCurrentlyViewing = activeChatId === alertData.chatId;
        if (isCurrentlyViewing) {
          // console.log('Already viewing this chat → DO NOT highlight');

          setHighlightState(prev => ({
            ...prev,
            [alertData.chatId]: {
              highlighted: false,
              unreadCount: 0,
              lastMessage: prev[alertData.chatId]?.lastMessage,
              lastMessageTimestamp: Date.now(),
            },
          }));

          return;
        }

        try {
          const chatKey = SwrConf.Chat.list(searchQuery, user._id).key;
          const freshChats = await ChatService.fetchChats(
            searchQuery,
            user._id,
          );
          const updatedChat = freshChats.find(c => c._id === alertData.chatId);
          if (updatedChat) {
            setHighlightState(prev => {
              const current = prev[alertData.chatId] || {};

              return {
                ...prev,
                [alertData.chatId]: {
                  highlighted: true,
                  unreadCount: (current.unreadCount || 0) + 1,
                  lastMessage: updatedChat.lastMessage,
                  lastMessageTimestamp: Date.now(),
                },
              };
            });
            mutate(chatKey, freshChats, false);
          }
        } catch (error) {
          console.error('Error fetching updated chat data:', error);

          setHighlightState(prev => {
            const current = prev[alertData.chatId] || {};

            return {
              ...prev,
              [alertData.chatId]: {
                highlighted: true,
                unreadCount: (current.unreadCount || 0) + 1,
                lastMessage: current.lastMessage,
                lastMessageTimestamp: Date.now(),
              },
            };
          });
        }
      };

      socket.on(NEW_MESSAGE_ALERT, handleNewMessageAlert);
      return () => {
        socket.off(NEW_MESSAGE_ALERT, handleNewMessageAlert);
      };
    }
  }, [socket, user?._id, searchQuery]);

  const onRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      await fetchData();
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchData]);

  useFocusEffect(
    useCallback(() => {
      const reloadHighlightState = async () => {
        try {
          // console.log('ChatScreen focused, reloading highlight state...');
          const stored = await AsyncStorage.getItem(HIGHLIGHT_STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            // console.log('Reloaded highlight state on focus:', parsed);
            setHighlightState(parsed);
          }
        } catch (error) {
          console.error('Error reloading highlight state:', error);
        }
      };

      reloadHighlightState();
      fetchData();
    }, [fetchData]),
  );

  useEffect(() => {
    if (user?._id) {
      console.log(
        'User ID changed, fetching data. Highlight state:',
        highlightState,
      );
      fetchData();
    }
  }, [user, fetchData]);

  const handleOnLongPress = (chatId: string) => {
    setIsSelecting(true);
    setSelectedChats(prevState => ({...prevState, [chatId]: true}));
  };

  const handlePress = () => {
    setIsSelecting(!isSelecting);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedChats({});
    } else {
      const allChats = mergedChatData.reduce((acc, chat) => {
        acc[chat._id] = true;
        return acc;
      }, {} as SelectedChats);
      setSelectedChats(allChats);
    }
    setSelectAll(!selectAll);
  };

  const handleCheckboxToggle = (chatId: string) => {
    setSelectedChats(prevState => {
      const newState = {...prevState};
      if (newState[chatId]) {
        delete newState[chatId];
      } else {
        newState[chatId] = true;
      }
      return newState;
    });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleDeleteChats = async () => {
    if (!user?._id) return;
    const chatIdsToDelete = Object.keys(selectedChats).filter(
      chatId => selectedChats[chatId],
    );

    if (chatIdsToDelete.length === 0) {
      showToast('error', 'No chats selected');
      return;
    }

    try {
      await Promise.all(
        chatIdsToDelete.map(chatId => ChatService.deleteChat(chatId)),
      );

      const chatKey = SwrConf.Chat.list(searchQuery, user._id).key;
      const updatedChatData = mergedChatData.filter(
        chat => !chatIdsToDelete.includes(chat._id),
      );
      mutate(chatKey, updatedChatData, false);

      setHighlightState(prev => {
        const newState = {...prev};
        chatIdsToDelete.forEach(chatId => {
          delete newState[chatId];
        });
        return newState;
      });

      showToast(
        'success',
        `${chatIdsToDelete.length} chat${
          chatIdsToDelete.length > 1 ? 's' : ''
        } deleted successfully!`,
      );
    } catch (error) {
      console.error('Failed to delete chats:', error);
      showToast('error', 'Failed to delete chats!');
    } finally {
      setDeleteChatId(null);
      setModalVisible(false);
      setIsSelecting(false);
      setSelectedChats({});
      setSelectAll(false);
    }
  };

  const handleDeleteRequest = () => {
    const selectedCount = Object.keys(selectedChats).filter(
      chatId => selectedChats[chatId],
    ).length;

    if (selectedCount === 0) {
      showToast('error', 'No chats selected');
      return;
    }

    setModalVisible(true);
  };

  useEffect(() => {
    const allSelected =
      mergedChatData.length > 0 &&
      mergedChatData.every(chat => selectedChats[chat._id]);
    setSelectAll(allSelected);
  }, [mergedChatData, selectedChats]);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedView
        style={styles.outerContainer}
        lightColor={theme.colors.background}>
        {isSelecting ? (
          <CommonHeader
            headerText="Select Chats"
            rightButton={<SkipButton onPress={handlePress} />}
            onBackPress={() => setIsSelecting(false)}
          />
        ) : (
          <CommonHeader headerText="Chats" />
        )}
        <ThemedSafeArea
          edges={['bottom']}
          style={styles.safeArea}
          lightColor={theme.colors.background}>
          <ThemedView style={styles.container}>
            <CustomTextInput
              placeholder="Search"
              onChangeText={handleSearch}
              left={
                <TextInput.Icon
                  icon={() => (
                    <Icon
                      name="search"
                      size={30}
                      color={theme.colors.primary}
                    />
                  )}
                />
              }
            />
            {isSelecting ? (
              <ThemedView style={styles.selectAllContainer}>
                <ThemedText
                  style={styles.selectAllText}
                  lightColor={theme.colors.primary}>
                  Select All
                </ThemedText>
                <ThemedView
                  style={[
                    styles.checkboxWrapper,
                    Platform.OS === 'ios' && {
                      borderColor: theme.colors.primary,
                      borderWidth: 1,
                      borderRadius: 50,
                    },
                  ]}>
                  <Checkbox
                    status={selectAll ? 'checked' : 'unchecked'}
                    onPress={handleSelectAll}
                  />
                </ThemedView>
              </ThemedView>
            ) : null}
            <Divider bold style={{backgroundColor: theme.colors.grey}} />
            <ThemedScrollView
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={onRefresh}
                />
              }>
              <ThemedView style={styles.chatContainer}>
                {chatLoading ? (
                  <ActivityIndicator
                    size="large"
                    color={theme.colors.primary}
                  />
                ) : mergedChatData.length === 0 ? (
                  <ThemedView style={styles.noChatsContainer}>
                    <ThemedText
                      style={styles.noChatsText}
                      lightColor={theme.colors.placeholder}>
                      No chats found
                    </ThemedText>
                  </ThemedView>
                ) : isSelecting ? (
                  mergedChatData.map(chat => (
                    <TouchableOpacity
                      key={chat._id}
                      onPress={() => handleCheckboxToggle(chat._id)}>
                      <ThemedView style={styles.chatCard}>
                        <ThemedView style={styles.chats}>
                          <ThemedView style={styles.profile}>
                            <Image
                              style={styles.profileImage}
                              source={
                                chat.avatar
                                  ? {uri: chat.avatar}
                                  : DummyProfileIcon
                              }
                            />
                          </ThemedView>
                          <ThemedView style={styles.maxWidth}>
                            <ThemedText
                              lightColor={theme.colors.neutralDark}
                              style={styles.username}
                              numberOfLines={1}
                              ellipsizeMode="tail">
                              {chat.username}
                            </ThemedText>
                          </ThemedView>
                        </ThemedView>
                        <ThemedView
                          style={[
                            styles.checkboxWrapper,
                            Platform.OS === 'ios' && {
                              borderColor: theme.colors.primary,
                              borderWidth: 1,
                              borderRadius: 50,
                            },
                          ]}>
                          <Checkbox
                            status={
                              selectedChats[chat._id] ? 'checked' : 'unchecked'
                            }
                          />
                        </ThemedView>
                      </ThemedView>
                    </TouchableOpacity>
                  ))
                ) : (
                  mergedChatData.map(chat => (
                    <TouchableOpacity
                      key={chat._id}
                      onLongPress={() => handleOnLongPress(chat._id)}
                      onPress={() => {
                        console.log('Navigating to Messages with data:', {
                          username: chat.username,
                          chatId: chat._id,
                          avatar: chat.avatar,
                          initialLoading: true,
                        });

                        setHighlightState(prev => ({
                          ...prev,
                          [chat._id]: {
                            highlighted: false,
                            unreadCount: 0,
                          },
                        }));

                        navigation.navigate('Messages', {
                          username: chat.username,
                          chatId: chat._id,
                          avatar: chat.avatar,
                          initialLoading: true,
                          justConnected: true,
                        });
                      }}>
                      <ThemedView style={styles.chatCard}>
                        <ThemedView style={styles.chats}>
                          <ThemedView style={styles.profile}>
                            <Image
                              style={styles.profileImage}
                              source={
                                chat.avatar
                                  ? {uri: chat.avatar}
                                  : DummyProfileIcon
                              }
                            />
                          </ThemedView>
                          <ThemedView style={styles.maxWidth}>
                            <ThemedText
                              lightColor={theme.colors.neutralDark}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                              style={[
                                styles.username,
                                chat.highlighted && styles.boldText,
                              ]}>
                              {chat.username}
                            </ThemedText>
                            <ThemedText
                              lightColor={theme.colors.placeholder}
                              style={[
                                styles.lastMessage,
                                chat.highlighted && styles.boldText,
                              ]}
                              numberOfLines={1}
                              ellipsizeMode="tail">
                              {chat.lastMessage}
                            </ThemedText>
                          </ThemedView>
                        </ThemedView>
                        {chat.unreadCount && chat.unreadCount > 0 ? (
                          <ThemedView
                            style={[
                              styles.unreadBadge,
                              {backgroundColor: theme.colors.primary},
                            ]}>
                            <ThemedText
                              style={styles.unreadBadgeText}
                              lightColor={theme.colors.neutralLight}>
                              {chat.unreadCount}
                            </ThemedText>
                          </ThemedView>
                        ) : null}
                      </ThemedView>
                    </TouchableOpacity>
                  ))
                )}
              </ThemedView>
            </ThemedScrollView>
          </ThemedView>
          {isSelecting &&
            Object.keys(selectedChats).some(id => selectedChats[id]) && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDeleteRequest}>
                <AntDesignIcon
                  name="delete"
                  size={25}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
            )}
        </ThemedSafeArea>
        <CustomModal
          visible={modalVisible}
          setVisible={setModalVisible}
          title={`Are you sure you want to delete ${
            Object.keys(selectedChats).filter(id => selectedChats[id]).length
          } chat${
            Object.keys(selectedChats).filter(id => selectedChats[id]).length >
            1
              ? 's'
              : ''
          }?`}
          onSubmit={handleDeleteChats}
        />
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  outerContainer: {
    flex: 1,
  },
  safeArea: {
    gap: 24,
  },
  container: {
    flex: 1,
    marginHorizontal: 32,
    marginTop: 20,
    gap: 20,
  },
  searchInput: {
    borderRadius: 10,
  },
  textBox: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    fontWeight: 'medium',
    textAlign: 'center',
    height: 64,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  textInputisFocused: {
    borderWidth: 2,
    textAlign: 'left',
  },
  recentText: {
    fontFamily: 'Poppins-Medium',
    fontSize: 16,
    marginBottom: 16,
  },
  recentImageContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  recentImage: {
    width: 80,
    height: 92,
    borderRadius: 10,
  },
  chatContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 10,
  },
  noChatsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  noChatsText: {
    fontSize: 16,
    fontWeight: '600',
  },
  checkboxWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  chats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    flex: 1,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  profileImage: {
    width: 52,
    height: 52,
    borderRadius: 50,
  },
  boldText: {
    fontFamily: 'Poppins-Bold',
  },
  username: {
    fontFamily: 'Poppins-Medium',
    fontSize: 20,
  },
  maxWidth: {
    maxWidth: '78%',
    flex: 1,
  },
  lastMessage: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
  },
  selectAllContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 5,
  },
  selectAllText: {
    fontFamily: 'Poppins',
    fontWeight: 'bold',
    fontSize: 16,
  },
  deleteButton: {
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 16,
    elevation: 5,
  },
  unreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    fontSize: 12,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
  },
});

export default ChatScreen;
