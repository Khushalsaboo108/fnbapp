import React, {useState} from 'react';
import {
  StyleSheet,
  Image,
  Pressable,
  RefreshControl,
  FlatList,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import ThemedText from '../../../components/themed/ThemedText';
import {useAppTheme} from '../../../contexts/ThemeContext';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import CommonHeader from '../../../components/common/CommonHeader';
import SettingButton from '../../../components/common/SettingButton';
import ImagePickerDialog from '../../../components/ImagePicker';
import EditButton from '../../../components/buttons/EditButton';
import ThemedView from '../../../components/themed/ThemedView';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import {Controller, useForm} from 'react-hook-form';
import {TCombinedImage, TImageFileData} from '../../../types/image.type';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import ImageGrid from '../../../components/common/ImageGrid';
import {
  calculateAge,
  createFormData,
  showToast,
} from '../../../utils/functions';
import UserServices from '../../../services/user-api.service';
import {CameraButtonIcon, DummyProfileIcon} from '../../../assets/images';
import VideoGrid from '../../../components/common/VideoGrid';

type TFormData = {
  profileImage: TCombinedImage | null;
};

const ProfileScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {control} = useForm<TFormData>();
  const [visible, setVisible] = useState(false);
  const {t} = useTranslation('myProfile');

  const {
    data: User,
    isLoading: userLoading,
    mutate: mutateCurrentUser,
  } = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const {data: Images, isLoading: imagesLoading} = useSWR(
    SwrConf.Images.post.key,
    SwrConf.Images.post.fetcher,
    SwrConf.Images.post.config,
  );

  const {data: UserPrompts, isLoading: userPromptsLoading} = useSWR(
    User ? SwrConf.Prompts.getUserPrompts(User._id).key : null,
    User ? SwrConf.Prompts.getUserPrompts(User._id).fetcher : null,
    User ? SwrConf.Prompts.getUserPrompts(User._id).config : undefined,
  );

  const {data: Videos, isLoading: videosLoading} = useSWR(
    SwrConf.Videos.post.key,
    SwrConf.Videos.post.fetcher,
    SwrConf.Videos.post.config,
  );

  const handleUpdateProfilePicture = async (newImage: TImageFileData) => {
    if (!newImage?.path) {
      return;
    }

    const fd = createFormData(
      {
        uri: newImage.path,
        type: newImage.mime || 'image/jpeg',
        name: newImage.filename || `photo_${Date.now()}.jpg`,
      },
      'profile',
    );
    try {
      const response = await UserServices.updateProfilePicture(fd);
      response.message && showToast('success', response.message);
      mutateCurrentUser();
    } catch (error) {
      throw error;
    }
  };

  const refreshControl = (
    <RefreshControl
      refreshing={userLoading || imagesLoading || userPromptsLoading || videosLoading}
      onRefresh={() => {
        mutate(SwrConf.User.profile.key);
        mutate(SwrConf.Images.post.key);
        mutate(SwrConf.Videos.post.key);
      }}
    />
  );

  const handleProfilePictureRemove = async () => {
    let fd = new FormData();
    fd.append('profile', '');
    try {
      const response = await UserServices.updateProfilePicture(fd);
      response.message && showToast('success', response.message);
      mutateCurrentUser();
    } catch (error) {
      throw error;
    }
  };

  return (
    <ThemedView style={styles.root} lightColor={theme.colors.background}>
      <CommonHeader
        headerText={t('myProfile')}
        rightButton={
          <SettingButton
            onPress={() =>
              navigation.navigate('ProfileLayout', {screen: 'Settings'})
            }
          />
        }
      />
      <ThemedScrollView
        refreshControl={refreshControl}
        lightColor={theme.colors.background}>
        <ThemedView style={styles.safeArea}>
          <Controller
            control={control}
            name="profileImage"
            rules={{
              required: t('profileImageRequired'),
            }}
            render={({field: {onChange, value}}) => (
              <ThemedView
                lightColor={theme.colors.background}
                style={styles.nameimageContainer}>
                <ThemedView
                  style={[
                    styles.profileImageContainer,
                    {
                      borderColor: theme.colors.stroke,
                      backgroundColor: theme.colors.background,
                    },
                  ]}>
                  <Image
                    source={
                      value
                        ? {uri: value.path}
                        : User?.profilePictures?.secure_url
                        ? {uri: User?.profilePictures?.secure_url}
                        : DummyProfileIcon
                    }
                    style={styles.profileImage}
                  />
                  <Pressable
                    onPress={() => {
                      setVisible(true);
                    }}>
                    <ThemedView style={styles.cameraIconContainer}>
                      <Image
                        source={CameraButtonIcon}
                        resizeMode="contain"
                        style={styles.cameraIconImage}
                      />
                    </ThemedView>
                  </Pressable>
                  <ImagePickerDialog
                    visible={visible}
                    removeOptionDisabled={!User?.profilePictures?.secure_url}
                    onDismiss={() => setVisible(false)}
                    onProfilePictureChange={(newImage) => {
                      if (newImage && typeof newImage !== 'string') {
                          onChange(newImage);
                          handleUpdateProfilePicture(newImage as TImageFileData);
                      } else {
                          onChange(newImage as TCombinedImage | null);
                      }
                    }}
                    profilePictureSelected={true}
                    selectedImage={User?.profilePictures}
                    onRemovingImage={handleProfilePictureRemove}
                    profilePictureAlreadySet={!!User?.profilePictures?.secure_url}
                    setProfilePictureChanged={() => { /* Your logic here if needed */ }}
                  />
                </ThemedView>
                <ThemedText
                  lightColor={theme.colors.text}
                  style={styles.username}>
                  {User?.firstName}
                  {','} {calculateAge(User?.dateOfBirth)}
                </ThemedText>
              </ThemedView>
            )}
          />
          <ThemedView
            lightColor={theme.colors.neutralLight}
            style={styles.profileDetailContainer}>
            <ThemedView style={styles.innerContainer}>
              <EditButton
                onPress={() => navigation.navigate('EditProfileLayout')}
              />
              <ThemedView style={styles.detailsContainer}>
                {User && User.about && (
                  <ThemedView>
                    <ThemedText
                      style={styles.about}
                      lightColor={theme.colors.grey}>
                      {t('about')}
                    </ThemedText>
                    <ThemedText
                      style={styles.about}
                      lightColor={theme.colors.text}>
                      {User.about}
                    </ThemedText>
                  </ThemedView>
                )}
                <ThemedView>
                  {Images && Images.data && Images.data.length > 0 && (
                    <ThemedText
                      style={styles.about}
                      lightColor={theme.colors.grey}>
                      {t('moreFromYou')}
                    </ThemedText>
                  )}
                  {Images && Images.data && Images.data.length > 0 && (
                    <ImageGrid images={Images.data} showAds={false} />
                  )}
                </ThemedView>
                <ThemedView>
                  {Videos && Videos.data && Videos.data.length > 0 && (
                    <ThemedText
                      style={styles.about}
                      lightColor={theme.colors.grey}>
                      {t('yourVideos')}
                    </ThemedText>
                  )}
                  {Videos && Videos.data && Videos.data.length > 0 && (
                    <VideoGrid videos={Videos.data} showAds={false} />
                  )}
                </ThemedView>
                <ThemedView>
                  {UserPrompts?.data?.length ? (
                    <ThemedText
                      style={styles.about}
                      lightColor={theme.colors.grey}>
                      {t('yourPrompts')}
                    </ThemedText>
                  ) : null}
                  <FlatList
                    scrollEnabled={false}
                    data={UserPrompts?.data}
                    keyExtractor={item => item._id}
                    contentContainerStyle={styles.promptContentContainer}
                    renderItem={({item}) => (
                      <ThemedView style={styles.promptContainer}>
                        <ThemedText
                          style={[styles.promptQuestion]}
                          lightColor={theme.colors.neutralDark}>
                          {item?.promptId?.prompt}
                        </ThemedText>
                        <ThemedText
                          style={[styles.promptAnswer]}
                          lightColor={theme.colors.neutralDark}>
                          {item.answer}
                        </ThemedText>
                      </ThemedView>
                    )}
                  />
                </ThemedView>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  nameimageContainer: {
    paddingTop: 24,
    paddingBottom: 12,
    gap: 12,
    alignItems: 'center',
  },
  profileImageContainer: {
    width: 180,
    height: 180,
    margin: 'auto',
    padding: 4,
    borderRadius: 100,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    borderWidth: 5,
    elevation: 2,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
  cameraIconContainer: {
    position: 'absolute',
    right: -15,
    top: -50,
  },
  cameraIconImage: {
    width: 48,
    height: 48,
  },
  profileDetailContainer: {
    flex: 1,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  innerContainer: {
    marginBottom: 72,
  },
  detailsContainer: {
    gap: 15,
    marginTop: 32,
  },
  about: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    marginBottom: 5,
    width: '90%',
    margin: 'auto',
  },
  username: {
    fontSize: 27,
    fontFamily: 'Poppins-SemiBold',
  },
  promptContentContainer: {
    marginBottom: 20,
    width: '90%',
    margin: 'auto',
  },
  promptContainer: {
    marginBottom: 10,
  },
  promptQuestion: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
    lineHeight: 20,
  },
  promptAnswer: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    lineHeight: 20,
  },
});

export default ProfileScreen;