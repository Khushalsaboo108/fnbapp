/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import useSWR from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import {screens} from '../../constants/post-register-screens';
import LoadingDialog from '../../components/LoadingDialog';
import {checkIfProfileCompleted} from '../../utils/functions';

const LayoutNavigator = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const [screenName, setScreenName] = useState<string>();
  const {data: User, isLoading: isUserLoading} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  useEffect(() => {
    if (isUserLoading) {
      return;
    }
    if (User && screens) {
      console.log(User, 'User');
      (() => {
        if (checkIfProfileCompleted(User)) {
          setScreenName('TabLayout');
          return;
        }
        screens.map((screen: any) => {
          if (User && screen.id === User?.profileCompletion) {
            setScreenName(screen.name);
          }
        });
      })();
    }
  }, [User, isUserLoading]);

  useEffect(() => {
    if (screenName) {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: screenName}],
        }),
      );
    }
  }, [screenName]);

  return <LoadingDialog visible={true} />;
};

export default LayoutNavigator;
