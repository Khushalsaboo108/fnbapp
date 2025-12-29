import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import PaperIcon from 'react-native-paper/src/components/Icon';
import CommonHeader from '../../components/common/CommonHeader';
import ThemedView from '../../components/themed/ThemedView';
import ThemedText from '../../components/themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {TCombinedImage} from '../../types/image.type';
import ImagePickerDialog from '../../components/ImagePicker';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {SwrConf} from '../../configs/swr-fetcher';
import useSWR, {mutate} from 'swr';
import {useSocket} from '../../contexts/SocketContext';
import {Message, User} from '../../types/messages-api.type';
import {
  listenForNewMessages,
  sendMessage,
  setActiveChatId,
} from '../../utils/socket';
import {formatDate, showToast} from '../../utils/functions';
import {NEW_MESSAGE} from '../../constants/const';
import MessageService from '../../services/messages-api.service';
import {DummyProfileIcon, FlowerIcon, ThumbsUpIcon} from '../../assets/images';
import {ThumbApiService} from '../../services/thumb-api.service';
import {FlowersService} from '../../services/flowers-api.service';
import CustomButton from '../../components/common/Button';
import RBSheet from 'react-native-raw-bottom-sheet';
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
} from '@react-navigation/native';
import CustomModal from '../../components/common/Modal';
import {useTranslation} from 'react-i18next';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {BlockApiService} from '../../services/block-api.service';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HIGHLIGHT_STORAGE_KEY = '@chat_highlights';

const MessagesScreen = ({
  route,
  navigation,
}: {
  route: any;
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {chatId} = route.params;
  const [loadingMore, setLoadingMore] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [visible, setVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<
    TCombinedImage | null | undefined
  >(undefined);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [canSendMessage, setCanSendMessage] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'accepted' | 'rejected' | 'pending' | 'blocked' | 'none' | null | undefined
  >(undefined);
  const [showMenu, setShowMenu] = useState(false);
  const [blockModalVisible, setBlockModalVisible] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [connectionLoading, setConnectionLoading] = useState(false);
  const [flowerCount, setFlowerCount] = useState<number>(0);
  const [isBlockedByMe, setIsBlockedByMe] = useState(false);
  const [isBlockedByOther, setIsBlockedByOther] = useState(false);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const bottomSheetRef = useRef<any>(null);
  const {t} = useTranslation('userProfile');
  const loadingDialog = useLoadingDialog();
  const socket = useSocket();
  const {data: user} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const [otherUserProfile, setOtherUserProfile] = useState({
    username: route.params?.username || 'User',
    avatar: route.params?.avatar || '',
  });

  console.log('MessagesScreen Loaded. Route Params:', route.params);

  const {data: chatData, error: chatError} = useSWR(
    user?._id ? SwrConf.Messages.chatData(chatId, page, user._id).key : null,
    user?._id
      ? SwrConf.Messages.chatData(chatId, page, user._id).fetcher
      : null,
    user?._id ? SwrConf.Messages.chatData(chatId, page, user._id).config : {},
  );

  console.log('SWR Data (chatData):', chatData);
  console.log('SWR Error (chatError):', chatError);

  const currentUserId = user?._id;
  const chat = chatData;
  const {data: totalFlowers, error} = useSWR(
    SwrConf.Flowers.count,
    FlowersService.getFlowersCount,
  );

  useEffect(() => {
    if (socket?.connected) {
      console.log('✅ Socket is connected on mount/update');
      setIsSocketReady(true);
    } else {
      console.log('❌ Socket is not connected on mount/update');
      setIsSocketReady(false);
    }

    const handleConnect = () => {
      console.log('✅ Socket connected event');
      setIsSocketReady(true);
    };

    const handleDisconnect = () => {
      console.log('❌ Socket disconnected event');
      setIsSocketReady(false);
    };

    if (socket) {
      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
    }

    return () => {
      if (socket) {
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
      }
    };
  }, [socket, socket?.connected]);

  useEffect(() => {
    if (route.params?.justConnected && socket?.connected && chatId) {
      // console.log('Just connected - allowing messages immediately');
      setCanSendMessage(true);
      return;
    }

    const isReady =
      socket?.connected &&
      chatId &&
      chatData !== undefined &&
      !isBlockedByMe &&
      !isBlockedByOther;

    setCanSendMessage(isReady);
  }, [
    route.params?.justConnected,
    socket?.connected,
    chatId,
    chatData,
    isBlockedByMe,
    isBlockedByOther,
  ]);

  useEffect(() => {
    if (totalFlowers) {
      setFlowerCount(totalFlowers.totalFlowers ?? 0);
    }
    if (error) {
      console.error('Error fetching flower count:', error);
    }
  }, [totalFlowers, error]);

  const getRecipientUserId = () => {
    if (chat?.chatDetails?.members) {
      const recipient = chat.chatDetails.members.find(
        (member: {_id: string}) => member._id !== currentUserId,
      );
      return recipient?._id;
    }
    return null;
  };

  const handleSendFlowersOnly = async () => {
    try {
      if (!flowerCount || flowerCount < 50) {
        showToast('error', 'Not enough flowers to send.');
        return;
      }
      const recipientUserId = getRecipientUserId();
      if (!recipientUserId) {
        console.error('Recipient user ID is missing.');
        showToast('error', 'Recipient not found.');
        return;
      }
      await FlowersService.sendFlowers(recipientUserId, 50);
      showToast('success', 'Flowers sent successfully!');
      mutate(SwrConf.Flowers.count);
      bottomSheetRef.current?.close();
    } catch (error) {
      console.error('Error sending flowers:', error);
      showToast('error', 'Failed to send flowers.');
    }
  };

  const handleScroll = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const {contentOffset, contentSize, layoutMeasurement} = nativeEvent;
    const contentHeight = contentSize.height;
    const viewportHeight = layoutMeasurement.height;
    const currentOffsetY = contentOffset.y;
    const isAtBottom = currentOffsetY + viewportHeight >= contentHeight - 1;
    setAtBottom(isAtBottom);
    setShowScrollToBottom(currentOffsetY > 50 && !isAtBottom);
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToEnd({animated: true});
      }
    }, 100);
    setShowScrollToBottom(false);
  };

  useEffect(() => {
    setActiveChatId(chatId);
    return () => {
      setActiveChatId(null);
    };
  }, [chatId]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      setPage(nextPage);
    } catch (error) {
      console.error('Error loading more messages:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await handleLoadMore();
    setRefreshing(false);
  };

  const sendMessageHandler = async () => {
    if (!canSendMessage) {
      console.warn('Cannot send message - chat not ready');
      showToast('error', 'Please wait, connecting...');
      return;
    }

    if (!chatData || !chatData.members || !user?._id || !socket?.connected) {
      console.warn('Missing required data for sending message');
      showToast('error', 'Connection not established');
      return;
    }

    const memberIds = chatData.members.map(member => member._id);

    try {
      if (inputText && !selectedImage) {
        sendMessage(socket, chatId, inputText, memberIds, null, setMessages);
      } else if (selectedImage) {
        const imagePath = selectedImage.path;
        if (typeof imagePath === 'string') {
          const sentMessage = await MessageService.sendAttachments(chatId, [
            imagePath,
          ]);
          setMessages(prev => [...prev, sentMessage]);
        } else {
          console.error('Selected image path is not a string:', selectedImage);
          showToast('error', 'Invalid image selected.');
        }
      } else {
        console.warn('Attempted to send empty message.');
      }
      setInputText('');
      setSelectedImage(null);
    } catch (error) {
      console.error('Error sending message:', error);
      showToast('error', 'Failed to send message.');
    }
  };

  const username = otherUserProfile.username;
  const avatar = otherUserProfile.avatar;

  useEffect(() => {
    if (chatData?.messages) {
      setMessages(prevMessages => {
        const allMessages =
          page === 1
            ? chatData.messages
            : [...chatData.messages, ...prevMessages];
        const uniqueMessages = Array.from(
          new Map(allMessages.map(msg => [msg._id, msg])).values(),
        );
        return uniqueMessages;
      });
      setHasMore(chatData.messages.length > 0);
    }
    if (chatData?.otherUser) {
      setOtherUserProfile({
        username: chatData.otherUser.username,
        avatar: chatData.otherUser.avatar,
      });
    }
  }, [chatData?.messages, chatData?.otherUser]);

  const clearHighlightForCurrentChat = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(HIGHLIGHT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed[chatId]) {
          parsed[chatId] = {
            ...parsed[chatId],
            highlighted: false,
            unreadCount: 0,
          };
          await AsyncStorage.setItem(
            HIGHLIGHT_STORAGE_KEY,
            JSON.stringify(parsed),
          );
          console.log(`✅ Cleared highlight for chat ${chatId} in storage`);
        }
      }
    } catch (error) {
      console.error('Error clearing highlight in storage:', error);
    }
  }, [chatId]);

  useFocusEffect(
    useCallback(() => {
      // console.log('📱 MessagesScreen focused, setting active chat:', chatId);
      setActiveChatId(chatId);
      clearHighlightForCurrentChat();

      return () => {
        // console.log('📱 MessagesScreen unfocused, clearing active chat');
        clearHighlightForCurrentChat();
        setActiveChatId(null);
      };
    }, [chatId, clearHighlightForCurrentChat]),
  );

  useEffect(() => {
    if (socket && user?._id) {
      listenForNewMessages(socket, setMessages, user._id);
      const handleNewMessageForThisChat = (newMessage: any) => {
        console.log('NEW_MESSAGE event received:', newMessage);
        if (newMessage.chatId === chatId) {
          // console.log('Message is for current chat, clearing highlight');
          clearHighlightForCurrentChat();
        }
      };

      socket.on(NEW_MESSAGE, handleNewMessageForThisChat);

      return () => {
        socket.off(NEW_MESSAGE, handleNewMessageForThisChat);
      };
    }
  }, [socket, user?._id, chatId, clearHighlightForCurrentChat]);

  useEffect(() => {
    setIsBlockedByMe(false);
    setIsBlockedByOther(false);

    if (chatError && chatError.status === 403) {
      const innerData = chatError.data?.data || chatError.data;
      const unblockStatus = innerData?.unblockStatus;

      if (unblockStatus === true) {
        setIsBlockedByMe(true);
      } else if (unblockStatus === false) {
        setIsBlockedByOther(true);
      }
    } else if (chatData) {
      setConnectionStatus(chatData.connectionStatus);

      if (chatData.connectionStatus === 'blocked') {
        if (chatData.unblockStatus === true) {
          setIsBlockedByMe(true);
        } else {
          setIsBlockedByOther(true);
        }
      }
    }
  }, [chatData, chatError]);

  const getTargetUserId = () =>
    chat?.chatDetails.members.find((user: User) => user._id !== currentUserId)
      ?._id;

  const handleConnectionAction = async () => {
    const targetUserId = getTargetUserId();
    if (!targetUserId) {
      console.error(`No target user ID found to accept request.`);
      return;
    }
    setConnectionLoading(true);
    setConnectionStatus('accepted');
    try {
      const response = await ThumbApiService.setThumbsUpAndDown({
        targetUserId: targetUserId,
        type: true,
      });
      if (response?.message) {
        showToast('success', response.message);
      }
      setConnectionStatus('accepted');
    } catch (error) {
      console.error(`Accept request failed:`, error);
      showToast('error', `Failed to accept request.`);
      setConnectionStatus('pending');
    } finally {
      setConnectionLoading(false);
    }
  };

  const handleBlockUser = async () => {
    const targetUserId = getRecipientUserId();
    if (!targetUserId) {
      showToast('error', 'User not found.');
      return;
    }
    try {
      loadingDialog.show();
      await BlockApiService.blockUser(targetUserId);
      showToast('success', 'User blocked successfully');
      setIsBlockedByMe(true);
      setIsBlockedByOther(false);
      mutate(SwrConf.Connections.get.key);
      mutate(SwrConf.Thumb.paginate().key);
      mutate(SwrConf.Likes.likedByMe.key);
      mutate(SwrConf.Likes.likedMe.key);
    } catch (error) {
      console.error('Failed to block user:', error);
      showToast('error', 'Failed to block user');
    } finally {
      loadingDialog.hide();
    }
  };

  const handleUnblockUser = async () => {
    const targetUserId = getRecipientUserId();
    console.log('targetUserId', targetUserId);
    if (!targetUserId) {
      showToast('error', 'User not found.');
      return;
    }
    try {
      loadingDialog.show();
      await BlockApiService.unblockUser(targetUserId);
      showToast('success', 'User unblocked successfully');
      setIsBlockedByMe(false);
      setIsBlockedByOther(false);
      if (user) {
        mutate(SwrConf.Messages.chatData(chatId, page, user._id).key);
      }
    } catch (error) {
      console.error('Failed to unblock user:', error);
      showToast('error', 'Failed to unblock user');
    } finally {
      loadingDialog.hide();
    }
  };

  const renderChatLoadingIndicator = () => {
    if (chatData === undefined && !chatError) {
      return (
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <ThemedText
            style={styles.loadingText}
            lightColor={theme.colors.placeholder}>
            Loading chat...
          </ThemedText>
        </ThemedView>
      );
    }
    return null;
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedView
        style={styles.outerContainer}
        lightColor={theme.colors.background}>
        <CommonHeader
          headerText={
            <ThemedView style={styles.headerContent}>
              <Image
                style={styles.profileImage}
                source={
                  otherUserProfile.avatar
                    ? {uri: otherUserProfile.avatar}
                    : DummyProfileIcon
                }
              />
              <ThemedView style={styles.headerTextContainer}>
                <ThemedText
                  style={styles.profileName}
                  lightColor={theme.colors.neutralDark}
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {otherUserProfile.username}
                </ThemedText>
                {!canSendMessage &&
                  (chatData === undefined || !socket?.connected) && (
                    <ThemedText
                      style={styles.connectionStatus}
                      lightColor={theme.colors.placeholder}>
                      Connecting...
                    </ThemedText>
                  )}
              </ThemedView>
            </ThemedView>
          }
          rightButton={
            <TouchableOpacity onPress={() => setShowMenu(prev => !prev)}>
              <ThemedView style={styles.icons}>
                <Icon
                  name="more-vertical"
                  size={20}
                  color={theme.colors.primary}
                  style={styles.icon}
                />
              </ThemedView>
            </TouchableOpacity>
          }
          styleOverrides={{
            headerContainer: {justifyContent: 'flex-start'},
            headerText: {width: '81%'},
          }}
        />
        {showMenu && (
          <ThemedView style={styles.dropdownMenu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setBlockModalVisible(true);
              }}>
              <ThemedText
                style={styles.menuText}
                lightColor={theme.colors.primary}>
                Block Account
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        )}
        <CustomModal
          visible={blockModalVisible}
          setVisible={setBlockModalVisible}
          title={t('profile.confirm_block')}
          onSubmit={async () => {
            setBlockModalVisible(false);
            await handleBlockUser();
          }}
        />
        <ThemedSafeArea
          edges={isInputFocused ? [] : ['bottom']}
          lightColor={theme.colors.neutralLight}>
          <ThemedView
            style={styles.chatContainer}
            lightColor={theme.colors.background}>
            {renderChatLoadingIndicator()}
            <ThemedScrollView
              reference={scrollViewRef}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              onContentSizeChange={() => {
                if (atBottom) {
                  scrollToBottom();
                }
              }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }>
              <ThemedView style={styles.chatContent}>
                {messages.map((message, index) => {
                  const currentDate = formatDate(message.date);
                  const previousDate =
                    index > 0 ? formatDate(messages[index - 1].date) : null;
                  const showDate = currentDate !== previousDate;
                  if (message.type === 'FLOWERS') {
                    if (message.sender === 'outgoing') {
                      return (
                        <React.Fragment key={`${message._id}-${index}`}>
                          <ThemedView style={styles.flowerView}>
                            <ThemedText
                              style={styles.flowerText}
                              lightColor={theme.colors.placeholder}>
                              {connectionStatus === 'accepted' &&
                              message.text.includes('Connect with')
                                ? (() => {
                                    const nameMatch = message.text.match(
                                      /Connect with (.+?)[\?\.]$/i,
                                    );
                                    const name = nameMatch
                                      ? nameMatch[1]
                                      : 'user';
                                    return `${message.text.replace(
                                      /\s*Would you like to Connect with.+$/,
                                      '',
                                    )} You are now connected with ${name}!`;
                                  })()
                                : message.text}
                            </ThemedText>
                          </ThemedView>
                        </React.Fragment>
                      );
                    }
                    return null;
                  }
                  return (
                    <React.Fragment key={`${message._id}-${index}`}>
                      {showDate && (
                        <ThemedView
                          style={styles.date}
                          lightColor={theme.colors.lightGrey}>
                          <ThemedText
                            style={styles.dateText}
                            lightColor={theme.colors.neutralDark}>
                            {currentDate}
                          </ThemedText>
                        </ThemedView>
                      )}
                      <ThemedView
                        style={
                          message.sender === 'incoming'
                            ? styles.incomingMessage
                            : styles.outgoingMessage
                        }>
                        <ThemedView
                          style={
                            message.sender === 'incoming'
                              ? [
                                  styles.incomingMessageBubble,
                                  (message.attachments?.length ?? 0) > 0
                                    ? styles.incomingMessageBubbleWithAttachment
                                    : null,
                                ]
                              : [
                                  styles.outgoingMessageBubble,
                                  (message.attachments?.length ?? 0) > 0
                                    ? styles.outgoingMessageBubbleWithAttachment
                                    : null,
                                ]
                          }
                          lightColor={
                            message.sender === 'incoming'
                              ? theme.colors.lightGrey
                              : theme.colors.primary
                          }>
                          {message.text && (
                            <ThemedText
                              lightColor={
                                message.sender === 'incoming'
                                  ? theme.colors.neutralDark
                                  : theme.colors.neutralLight
                              }>
                              {message.text}
                            </ThemedText>
                          )}
                          {message.attachments &&
                            message.attachments.map(attachment => (
                              <Image
                                key={attachment._id}
                                source={{uri: attachment.secure_url}}
                                style={styles.imageAttachment}
                              />
                            ))}
                        </ThemedView>
                        <ThemedText
                          style={styles.timestamp}
                          lightColor={theme.colors.neutralDark}>
                          {message.time}
                        </ThemedText>
                      </ThemedView>
                    </React.Fragment>
                  );
                })}
              </ThemedView>
            </ThemedScrollView>
          </ThemedView>
          {isBlockedByMe ? (
            <ThemedView style={styles.blockedContainer}>
              <ThemedText
                style={styles.blockedText}
                lightColor={theme.colors.placeholder}>
                You blocked this user.
                <ThemedText
                  onPress={handleUnblockUser}
                  style={[styles.unblockText, {color: theme.colors.primary}]}>
                  {' '}
                  Unblock
                </ThemedText>
              </ThemedText>
            </ThemedView>
          ) : isBlockedByOther ? (
            <ThemedView style={styles.blockedContainer}>
              <ThemedText
                style={styles.blockedText}
                lightColor={theme.colors.placeholder}>
                You are blocked by this user.
              </ThemedText>
            </ThemedView>
          ) : connectionStatus === 'accepted' ? (
            <ThemedView
              style={[
                styles.inputContainer,
                {
                  borderColor: theme.colors.lightGrey,
                  backgroundColor: theme.colors.neutralLight,
                },
              ]}>
              {showScrollToBottom && (
                <TouchableOpacity
                  style={[
                    styles.scrollToBottomButton,
                    {backgroundColor: theme.colors.neutralLight},
                  ]}
                  onPress={scrollToBottom}>
                  <Icon
                    name="chevron-down"
                    size={20}
                    color={theme.colors.neutralDark}
                  />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setVisible(true)}
                style={styles.positionRelative}>
                {selectedImage && (
                  <ThemedView
                    style={styles.imagePreviewContainer}
                    lightColor={theme.colors.neutralLight}>
                    <Image
                      source={{uri: selectedImage.path}}
                      style={styles.previewImageCircle}
                    />
                    <TouchableOpacity
                      style={[
                        styles.removeImageButton,
                        {backgroundColor: theme.colors.neutralLight},
                      ]}
                      onPress={() => setSelectedImage(null)}>
                      <Icon name="x" size={16} color={theme.colors.primary} />
                    </TouchableOpacity>
                  </ThemedView>
                )}
                <Image
                  source={require('../../assets/images/clip.png')}
                  style={styles.clipIcon}
                />
              </TouchableOpacity>
              <TextInput
                placeholder="Type a message"
                placeholderTextColor={theme.colors.placeholder}
                style={[
                  styles.input,
                  {
                    color: theme.colors.neutralDark,
                    backgroundColor: theme.colors.lightGrey,
                  },
                ]}
                value={inputText}
                onChangeText={setInputText}
                cursorColor={theme.colors.disabled}
                multiline
                scrollEnabled
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
              />
              <TouchableOpacity onPress={() => bottomSheetRef.current?.open()}>
                <Image source={FlowerIcon} style={styles.premiumIcon} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={sendMessageHandler}
                disabled={
                  (!inputText.trim() && !selectedImage) || !canSendMessage
                }
                style={{
                  opacity:
                    (!inputText.trim() && !selectedImage) || !canSendMessage
                      ? 0.5
                      : 1,
                }}>
                {!canSendMessage && (inputText.trim() || selectedImage) ? (
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.primary}
                  />
                ) : (
                  <Image
                    source={require('../../assets/images/send.png')}
                    style={styles.sendIcon}
                  />
                )}
              </TouchableOpacity>
            </ThemedView>
          ) : connectionStatus === 'pending' &&
            currentUserId !== chat?.chatDetails.creator &&
            messages[0]?.type === 'FLOWERS' ? (
            <ThemedView
              style={styles.requestActionContainer}
              lightColor={theme.colors.background}>
              <TouchableOpacity
                onPress={handleConnectionAction}
                style={[
                  styles.thumbsUpButton,
                  connectionLoading && {opacity: 0.7},
                  {
                    borderColor: theme.colors.success,
                    backgroundColor: theme.colors.neutralLight,
                  },
                ]}
                disabled={connectionLoading}>
                {connectionLoading ? (
                  <ActivityIndicator color={theme.colors.neutralDark!} />
                ) : (
                  <PaperIcon source={ThumbsUpIcon} size={30} />
                )}
              </TouchableOpacity>
            </ThemedView>
          ) : (connectionStatus === 'pending' || connectionStatus === 'none') &&
            messages.some(msg => msg.type === 'MESSAGE') ? (
            <ThemedView
              style={styles.pendingConnectionContainer}
              lightColor={theme.colors.background}>
              <ThemedText
                style={styles.pendingConnectionText}
                lightColor={theme.colors.placeholder}>
                You are not connected with {otherUserProfile.username}.{'\n'}
                Please connect to send a message.
              </ThemedText>
            </ThemedView>
          ) : null}
          <ImagePickerDialog
            title="Select a file"
            visible={visible}
            onDismiss={() => setVisible(false)}
            onProfilePictureChange={setSelectedImage}
            profilePictureSelected={true}
            showRemoveButton={false}
          />
          <RBSheet
            ref={bottomSheetRef}
            closeOnPressMask={true}
            customStyles={{
              container: {
                borderTopLeftRadius: 30,
                borderTopRightRadius: 30,
              },
            }}>
            <ThemedView style={styles.modalContent}>
              <ThemedView style={styles.modalContainer}>
                <Image source={FlowerIcon} style={styles.flowerImage} />
                <ThemedView style={styles.content}>
                  <ThemedText style={styles.otherContent} lightColor={theme.colors.neutralDark}>
                    {flowerCount < 50
                      ? 'Not enough flowers to send. Buy some flowers first.'
                      : `Send 50 flowers to ${otherUserProfile.username}`}
                  </ThemedText>
                </ThemedView>
              </ThemedView>
              <CustomButton
                title={flowerCount < 50 ? 'Buy Flowers' : 'Send Flower'}
                onPress={() => {
                  bottomSheetRef.current?.close();
                  if (flowerCount < 50) {
                    navigation.navigate('Flowers', {fromScreen: 'Messages'});
                  } else {
                    handleSendFlowersOnly();
                  }
                }}
              />
            </ThemedView>
          </RBSheet>
        </ThemedSafeArea>
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
  },
  outerContainer: {
    flex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -6,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerTextContainer: {
    marginLeft: 10,
    maxWidth: '80%',
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  connectionStatus: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  activeStatus: {
    fontSize: 12,
  },
  icons: {
    flexDirection: 'row',
  },
  icon: {},
  chatContainer: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 102,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 100,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    fontSize: 15,
    fontWeight: '500',
  },
  chatContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  date: {
    alignSelf: 'center',
    padding: 5,
    borderRadius: 10,
    marginBottom: 20,
  },
  dateText: {
    fontSize: 12,
  },
  incomingMessage: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  outgoingMessage: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    marginBottom: 15,
  },
  incomingMessageBubble: {
    padding: 10,
    maxWidth: '70%',
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    ...(Platform.OS === 'android' && {
      borderTopRightRadius: 15,
      borderBottomRightRadius: 15,
      borderBottomLeftRadius: 15,
    }),
  },
  outgoingMessageBubble: {
    padding: 10,
    maxWidth: '70%',
    borderTopLeftRadius: 15,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    ...(Platform.OS === 'android' && {
      borderTopLeftRadius: 15,
      borderBottomRightRadius: 15,
      borderBottomLeftRadius: 15,
    }),
  },
  incomingMessageBubbleWithAttachment: {
    padding: 2,
  },
  outgoingMessageBubbleWithAttachment: {
    padding: 2,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 5,
    marginHorizontal: 5,
  },
  imageAttachment: {
    width: 200,
    height: 200,
    borderRadius: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    paddingHorizontal: 15,
  },
  imagePreviewContainer: {
    position: 'absolute',
    bottom: 33,
    left: 0,
    width: 70,
    height: 100,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImageCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 5,
  },
  removeImageButton: {
    position: 'absolute',
    zIndex: 99,
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clipIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  input: {
    flex: 1,
    borderRadius: 12,
    fontSize: 14,
    paddingHorizontal: 16,
    fontFamily: 'Poppins-Regular',
    paddingVertical: Platform.OS === 'ios' ? 10 : 0,
    textAlignVertical: 'top',
    maxHeight: 100,
  },
  premiumIcon: {
    width: 34,
    height: 34,
    marginLeft: 10,
    marginRight: 10,
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  flowerImage: {
    width: 100,
    height: 100,
    marginLeft: -11,
  },
  content: {
    alignItems: 'flex-start',
    maxWidth: '75%',
  },
  otherContent: {
    fontSize: 14,
    fontFamily: 'Poppins-medium',
  },
  sendIcon: {
    width: 34,
    height: 34,
  },
  scrollToBottomButton: {
    position: 'absolute',
    bottom: 70,
    left: '50%',
    borderRadius: 25,
    padding: 10,
  },
  positionRelative: {
    position: 'relative',
  },
  flowerView: {
    alignItems: 'center',
    marginVertical: 5,
  },
  flowerText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 18,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  requestActionContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 24,
  },
  thumbsUpButton: {
    width: 60,
    height: 60,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 2, height: 1},
    shadowOpacity: 0.2,
    elevation: 5,
    zIndex: 2,
    borderWidth: 2,
    paddingBottom: 5,
  },
  blockedContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  blockedText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  unblockText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  pendingConnectionContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  pendingConnectionText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Poppins-Regular',
  },
});

export default MessagesScreen;
