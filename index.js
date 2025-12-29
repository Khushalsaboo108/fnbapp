/**
 * @format
 */

import 'react-native-reanimated';
import 'react-native-get-random-values';
import {AppRegistry} from 'react-native';
import Root from './src/Root';
import {name as appName} from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, {EventType} from '@notifee/react-native';
import {createChannels} from './src/utils/functions';
import {navigationRef} from './src/App';

createChannels();

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);

  await notifee.displayNotification({
    title: remoteMessage.data.title,
    body: remoteMessage.data.body,
    android: {
      channelId: remoteMessage.data.channel,
      pressAction: {
        id: remoteMessage.data.channel,
        launchActivity: 'default',
        chatId: remoteMessage.data.chatId,
      },
    },
  });
});

notifee.onBackgroundEvent(async ({type, detail}) => {
  console.log('onBackgroundEvent:', type, detail);
  switch (type) {
    case EventType.PRESS:
      if (navigationRef.isReady()) {
        if (detail.pressAction.id === 'Chat') {
          navigationRef.navigate('ChatLayout', {
            screen: 'Messages',
            chatId: detail.notification?.data?.chatId,
          });
        }
        if (detail.pressAction.id === 'Connection') {
          navigationRef.navigate('MatchesLayout');
        }
      }
      break;
    case EventType.DISMISSED:
      console.log('Notification dismissed:', detail.notification);
      break;
    default:
      break;
  }
});

AppRegistry.registerComponent(appName, () => Root);
