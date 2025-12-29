import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedView from '../../../components/themed/ThemedView';
import CustomButton from '../../../components/common/Button';
import ThemedText from '../../../components/themed/ThemedText';
import CommonHeader from '../../../components/common/CommonHeader';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {Controller, useForm} from 'react-hook-form';
import {PromptApiService} from '../../../services/prompt-api.service';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import CustomTextAreaInput from '../../../components/common/TextAreaInput';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import {HandleApiError, showToast} from '../../../utils/functions';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../../configs/swr-fetcher';
import {
  ICreatePromptResponse,
  IUpdatePromptResponse,
} from '../../../types/prompt-api.type';
import DeleteButton from '../../../components/buttons/DeleteButton';
import CustomModal from '../../../components/common/Modal';
import AuthFooter from '../../../components/common/AuthFooter';

type TRouteProp = RouteProp<
  {
    ProfileLayout: undefined;
    EditPrompt: {
      promptId: string;
      promptQuestion: string;
      promptAnswer: string;
      method: string;
      sampleAnswer: string;
    };
  },
  'EditPrompt'
>;

type TFormData = {
  prompt: string;
};

const EditPromptScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const loadingDialog = useLoadingDialog();
  const {control, formState, handleSubmit, setValue} = useForm<TFormData>();
  const route = useRoute<TRouteProp>();
  const {promptId, promptQuestion, promptAnswer, method, sampleAnswer} =
    route?.params;
  const [visible, setVisible] = useState(false);

  const {data: User} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const onSubmit = async (data: TFormData) => {
    loadingDialog.show();
    try {
      let response: ICreatePromptResponse | IUpdatePromptResponse;
      if (method === 'create') {
        response = await PromptApiService.createPrompt({
          promptId: promptId,
          answer: data.prompt.trim(),
        });
      } else {
        response = await PromptApiService.updatePrompt(promptId, {
          answer: data.prompt.trim(),
        });
      }
      response.message && showToast('success', response.message);
      response.message &&
        User &&
        mutate(SwrConf.Prompts.getUserPrompts(User._id).key);
      response.message && navigation.goBack();
    } catch (error) {
      HandleApiError(error);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await PromptApiService.deletePrompt(promptId);
      response.message && showToast('success', response.message);
      response.message &&
        User &&
        mutate(SwrConf.Prompts.getUserPrompts(User._id).key);
      response.message && navigation.goBack();
      response.message && setVisible(false);
    } catch (error) {
      HandleApiError(error);
    }
  };

  useEffect(() => {
    if (promptAnswer) {
      setValue('prompt', promptAnswer);
    }
  }, [promptAnswer, setValue]);

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader
          headerText={t('addPrompt')}
          rightButton={
            method !== 'create' && (
              <DeleteButton
                onPress={() => {
                  setVisible(true);
                  Keyboard.dismiss();
                }}
              />
            )
          }
        />
        <CustomModal
          visible={visible}
          setVisible={setVisible}
          title="Are you sure you want to delete this prompt?"
          onSubmit={handleDelete}
        />
        <ThemedSafeArea lightColor={theme.colors.background}>
          <ThemedView style={styles.container}>
            <ThemedView
              style={[
                styles.promptContainer,
                {borderColor: theme.colors.lightGrey},
              ]}
              lightColor={theme.colors.neutralLight}>
              <ThemedText
                style={styles.promptTitle}
                lightColor={theme.colors.primary}>
                {promptQuestion}
              </ThemedText>
              <Controller
                control={control}
                name="prompt"
                rules={{
                  required: 'Please enter a prompt.',
                  validate: value =>
                    value.trim().length > 0 || 'Prompt cannot be empty.',
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <CustomTextAreaInput
                    placeholder={sampleAnswer}
                    style={styles.textBox}
                    value={value}
                    autoFocus
                    onBlur={onBlur}
                    onChangeText={text => {
                      let cleaned = text.replace(/[^a-zA-Z\s]/g, '');
                      cleaned = cleaned.replace(/^\s+/, '');
                      cleaned = cleaned.replace(/\s{2,}/g, ' ');

                      onChange(cleaned);
                    }}
                  />
                )}
              />
            </ThemedView>
            <ThemedView style={{paddingVertical: 24}}>
              <CustomButton
                title={t('done')}
                onPress={handleSubmit(onSubmit)}
                disabled={!formState.isValid}
              />
              <AuthFooter
                footerText=""
                handleOnPress={() => null}
                linkText=""
              />
            </ThemedView>
          </ThemedView>
        </ThemedSafeArea>
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
  },
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '90%',
    margin: 'auto',
    justifyContent: 'space-between',
  },
  promptContainer: {
    borderWidth: 1,
    borderRadius: 24,
  },
  promptTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    padding: 20,
    paddingBottom: 0,
  },
  textBox: {
    borderWidth: 0,
    height: 150,
    borderRadius: 24,
  },
});

export default EditPromptScreen;
