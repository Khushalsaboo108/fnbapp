import React, {useEffect} from 'react';
import {StyleSheet, Image, TouchableOpacity, FlatList} from 'react-native';
import ThemedText from '../../../../components/themed/ThemedText';
import ThemedView from '../../../../components/themed/ThemedView';
import {useAppTheme} from '../../../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import CustomButton from '../../../../components/common/Button';
import ThemedScrollView from '../../../../components/themed/ThemedScrollView';
import useSWR from 'swr';
import {SwrConf} from '../../../../configs/swr-fetcher';
import {useLoadingDialog} from '../../../../contexts/LoadingContext';
import AuthFooter from '../../../../components/common/AuthFooter';
import {ChatPlusIcon, EditButtonIcon} from '../../../../assets/images';

const GAP_BETWEEN_CARDS = 16;

const QAndAContent = ({navigation}: any) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const loadingDialog = useLoadingDialog();

  const {data: User, isLoading: userIsLoading} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const {data: UserPrompts, isLoading: userPromptsLoading} = useSWR(
    User ? SwrConf.Prompts.getUserPrompts(User._id).key : null,
    User ? SwrConf.Prompts.getUserPrompts(User._id).fetcher : null,
    User ? SwrConf.Prompts.getUserPrompts(User._id).config : undefined,
  );

  useEffect(() => {
    if (userPromptsLoading && userIsLoading) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
    }
  }, [userIsLoading, userPromptsLoading, loadingDialog]);

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <ThemedView
        style={[
          styles.sectionContainer,
          {
            borderColor: theme.colors.lightGrey,
            marginBottom: GAP_BETWEEN_CARDS,
          },
        ]}
        lightColor={theme.colors.neutralLight}>
        <ThemedView style={styles.iconContainer}>
          <Image
            source={ChatPlusIcon}
            style={styles.imageIcon}
            resizeMode="contain"
          />
        </ThemedView>
        <ThemedText
          style={styles.sectionTitle}
          lightColor={theme.colors.neutralDark}>
          {t('detailedProfiles')}
        </ThemedText>
        <ThemedText
          style={styles.sectionDescription}
          lightColor={theme.colors.neutralDark}>
          {t('detailedProfilesDescription')}
        </ThemedText>
        <CustomButton
          title={t('addPrompt')}
          onPress={() => navigation.navigate('AddPrompt')}
        />
      </ThemedView>
      <FlatList
        scrollEnabled={false}
        data={UserPrompts?.data}
        keyExtractor={item => item._id}
        contentContainerStyle={{gap: GAP_BETWEEN_CARDS}}
        renderItem={({item}) => (
          <ThemedView
            style={[
              styles.sectionContainer,
              {borderColor: theme.colors.lightGrey},
            ]}
            lightColor={theme.colors.neutralLight}>
            <ThemedText
              style={[styles.sectionTitle, styles.sectionTitle2]}
              lightColor={theme.colors.primary}>
              {item?.promptId?.prompt}
            </ThemedText>
            <ThemedView style={styles.descriptionRow}>
              <ThemedText
                style={[styles.sectionDescription, styles.sectionDescription2]}
                lightColor={theme.colors.neutralDark}>
                {item.answer}
              </ThemedText>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('EditPrompt', {
                    promptId: item._id,
                    promptQuestion: item.promptId.prompt,
                    promptAnswer: item.answer,
                  })
                }>
                <Image
                  source={EditButtonIcon}
                  style={styles.editIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        )}
      />
      <AuthFooter footerText="" linkText="" handleOnPress={() => null} />
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    width: '100%',
    padding: 20,
    borderWidth: 1,
    borderRadius: 20,
    alignItems: 'center',
  },
  iconContainer: {
    marginTop: 12,
    marginBottom: 20,
  },
  imageIcon: {
    width: 35,
    height: 35,
  },
  sectionTitle: {
    width: '100%',
    fontSize: 25,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionDescription: {
    width: '100%',
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  sectionTitle2: {
    fontSize: 20,
    textAlign: 'left',
  },
  sectionDescription2: {
    textAlign: 'left',
    marginBottom: 0,
    paddingEnd: 15,
  },
  descriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingEnd: 20,
  },
  editIcon: {
    width: 18,
    height: 18,
  },
});

export default QAndAContent;
