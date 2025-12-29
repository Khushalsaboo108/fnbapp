import React, {useEffect, useState} from 'react';
import {StyleSheet} from 'react-native';
import ThemedView from '../../components/themed/ThemedView';
import ThemedText from '../../components/themed/ThemedText';
import PhotosContainer from '../../components/PhotosContainer';
import CustomButton from '../../components/common/Button';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import ImagePickerDialog from '../../components/ImagePicker';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {TCombinedImage, TImageFileData} from '../../types/image.type';
import useSWR from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import {PostServices} from '../../services/post-api.service';
import {createFormData, showToast} from '../../utils/functions';
import {useAuth} from '../../contexts/AuthContext';
import SkipButton from '../../components/common/SkipButton';
import UserServices from '../../services/user-api.service';
import LoadingDialog from '../../components/LoadingDialog';

const MAX_REGULAR_PHOTOS = 8;

const UploadPhotoScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const auth = useAuth();
  const {theme} = useAppTheme();
  const {t} = useTranslation('uploadYourPhoto');
  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const loadingDialog = useLoadingDialog();
  const [photos, setPhotos] = useState<(TCombinedImage | null)[]>(
    Array(MAX_REGULAR_PHOTOS).fill(null),
  );
  const [profilePictureSelected, setProfilePictureSelected] =
    useState<boolean>(false);
  const [profilePicture, setProfilePicture] = useState<
    string | TCombinedImage | null | undefined
  >();
  const [removeOptionDisabled, setRemoveOptionDisabled] =
    useState<boolean>(false);
  const [profilePictureChanged, setProfilePictureChanged] =
    useState<boolean>(false);

  const {
    data: User,
    isLoading: userIsLoading,
    mutate: mutateCurrentUser,
  } = useSWR(
    auth.isAuthenticated && auth.session?.accessToken
      ? SwrConf.User.profile.key
      : null,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const handleUpdateProfilePicture = async (
    newImage: TImageFileData | string,
  ) => {
    let fd;
    if (typeof newImage === 'string' && !newImage) {
      fd = new FormData();
      fd.append('profile', '');
    } else if (typeof newImage !== 'string' && newImage.path) {
      fd = createFormData(
        {
          uri: newImage.path,
          type: newImage.mime || 'image/jpeg',
          name: newImage.filename || `photo_${Date.now()}.jpg`,
        },
        'profile',
      );
    } else {
      return;
    }

    if (!fd) {
      return;
    }

    try {
      const response = await UserServices.updateProfilePicture(fd);
      response.message && showToast('success', response.message);
      mutateCurrentUser();
      return Promise.resolve(response);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update profile picture';
      showToast('error', errorMessage);
      console.error('Profile picture update error:', error);
      throw error;
    }
  };

  const onSubmit = async () => {
    try {
      loadingDialog.show();

      const fd = createFormData(photos, 'files');

      let response;
      if (profilePictureChanged) {
        if (profilePicture && typeof profilePicture !== 'string') {
          response = await handleUpdateProfilePicture(
            profilePicture as TImageFileData,
          );
        } else if (profilePicture === null || profilePicture === undefined) {
          response = await handleUpdateProfilePicture('');
        }
      }

      if (fd.getParts().length > 0) {
        response = await PostServices.uploadImages(fd);
      }

      if (response) {
        response.message && showToast('success', response.message);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to upload photos';
      showToast('error', errorMessage);
      console.error('Upload error:', error);
    } finally {
      loadingDialog.hide();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'EnableNotification'}],
        }),
      );
    }
  };

  useEffect(() => {
    if (!userIsLoading) {
      setProfilePicture(User?.profilePictures?.secure_url || undefined);
    }
  }, [User?.profilePictures?.secure_url, userIsLoading]);

  const handleDialogDismiss = () => {
    setVisible(false);
    setProfilePictureSelected(false);
    setSelectedIndex(undefined);
  };

  const profilePicIsSet = !!(profilePicture && typeof profilePicture === 'string');

  return (
    <>
      <LoadingDialog visible={loadingDialog.visible} />
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedView style={styles.container}>
            <SkipButton
              onPress={() => {
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{name: 'EnableNotification'}],
                  }),
                );
              }}
            />
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.title}>
              {t('title')}
            </ThemedText>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.description}>
              {t('description')}
            </ThemedText>
            <ImagePickerDialog
              visible={visible || profilePictureSelected}
              onDismiss={handleDialogDismiss}
              onChange={setPhotos}
              imageArray={photos}
              selectedIndex={selectedIndex}
              onProfilePictureChange={newImageValue => {
                setProfilePicture(newImageValue);
                if (newImageValue && typeof newImageValue !== 'string') {
                  handleUpdateProfilePicture(newImageValue as TImageFileData);
                } else if (
                  newImageValue === null ||
                  newImageValue === undefined
                ) {
                  handleUpdateProfilePicture('');
                }
              }}
              removeOptionDisabled={removeOptionDisabled}
              profilePictureSelected={profilePictureSelected}
              profilePictureAlreadySet={profilePicIsSet}
              setProfilePictureChanged={setProfilePictureChanged}
              maxAllowedImages={MAX_REGULAR_PHOTOS}
            />
            <PhotosContainer
              photos={photos}
              onImagePick={setSelectedIndex}
              setVisible={setVisible}
              userProfileImage={profilePicture}
              setRemoveOptionDisabled={setRemoveOptionDisabled}
              setProfilePictureSelected={setProfilePictureSelected}
            />
            <CustomButton title={t('next')} onPress={onSubmit} />
          </ThemedView>
        </ThemedSafeArea>
      </ThemedScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 32,
  },
  container: {
    flex: 1,
    width: '90%',
    gap: 15,
    margin: 'auto',
    justifyContent: 'space-around',
  },
  title: {
    fontSize: 34,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Poppins-Medium',
  },
});

export default UploadPhotoScreen;