import React, {useState, useEffect} from 'react';
import {StyleSheet, Dimensions, FlatList} from 'react-native';
import ThemedText from '../../../components/themed/ThemedText';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedView from '../../../components/themed/ThemedView';
import CommonHeader from '../../../components/common/CommonHeader';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import useSWR from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import {TPrompt} from '../../../types/prompt-api.type';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';

const AddPromptScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const loadingDialog = useLoadingDialog();
  const [numColumns, setNumColumns] = useState(2);
  const [filteredPrompts, setFilteredPrompts] = useState<
    TPrompt[] | undefined
  >();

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

  const {data: promptQuestions, isLoading: promptQuestionsLoading} = useSWR(
    SwrConf.Prompts.list.key,
    SwrConf.Prompts.list.fetcher,
    SwrConf.Prompts.list.config,
  );

  useEffect(() => {
    const filterUnAnsweredQuestions = () => {
      const answeredPromptIds = UserPrompts?.data.map(
        userPrompt => userPrompt.promptId._id,
      );
      const unansweredPrompts = promptQuestions?.data.filter(
        prompt => !answeredPromptIds?.includes(prompt._id),
      );
      setFilteredPrompts(unansweredPrompts);
    };
    if (promptQuestionsLoading && userIsLoading && userPromptsLoading) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
      filterUnAnsweredQuestions();
    }
  }, [
    UserPrompts,
    userPromptsLoading,
    loadingDialog,
    userIsLoading,
    promptQuestions,
    promptQuestionsLoading,
  ]);

  useEffect(() => {
    const screenWidth = Dimensions.get('window').width;
    if (screenWidth >= 768) {
      setNumColumns(3);
    } else {
      setNumColumns(2);
    }
  }, []);

  const renderPromptCard = ({item}: {item: TPrompt}) => {
    const screenWidth = Dimensions.get('window').width;
    const cardWidth = screenWidth / numColumns - 32;

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('EditPrompt', {
            promptId: item._id,
            promptQuestion: item.prompt,
            method: 'create',
            sampleAnswer: item.answer,
          })
        }>
        <ThemedView
          style={[
            styles.card,
            {
              width: cardWidth,
              borderColor: theme.colors.primary,
              backgroundColor: theme.colors.neutralLight,
            },
          ]}>
          <ThemedText
            numberOfLines={4}
            ellipsizeMode="tail"
            lightColor={theme.colors.neutralDark}
            style={styles.promptText}>
            {item.prompt}
          </ThemedText>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <CommonHeader headerText={t('addPrompt')} />
      <ThemedSafeArea style={styles.safeArea}>
        {filteredPrompts && filteredPrompts.length > 0 ? (
          <FlatList
            data={filteredPrompts}
            renderItem={renderPromptCard}
            keyExtractor={item => item._id}
            numColumns={numColumns}
            contentContainerStyle={styles.cardContainer}
            columnWrapperStyle={styles.cardColumn}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        ) : (
          <ThemedView style={styles.noPromptsContainer}>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.noPromptsText}>
              {t('Great Job! You have completed all the Prompts for now.')}
            </ThemedText>
          </ThemedView>
        )}
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '90%',
    margin: 'auto',
  },
  cardContainer: {
    marginHorizontal: 'auto',
    gap: 12,
  },
  cardColumn: {gap: 12},
  card: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1.2,
    padding: 12,
  },
  promptText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  noPromptsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noPromptsText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },  
});

export default AddPromptScreen;
