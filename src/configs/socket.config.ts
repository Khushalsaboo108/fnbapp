import {io} from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Socket_URL} from '../constants/const';

const connectSocket = async (
  providedToken?: string,
): Promise<ReturnType<typeof io> | null> => {
  try {
    let token = providedToken;

    if (!token) {
      const storedSession = await AsyncStorage.getItem('AuthSession');
      if (!storedSession) {
        console.error('No token found in AsyncStorage!');
        return null;
      }
      const session = JSON.parse(storedSession);
      token = session.refreshToken;
    }

    if (!token) {
      console.error('No refresh token available for socket connection!');
      return null;
    }

    const socket = io(Socket_URL, {
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Connected to server with token!');
    });

    socket.on('connect_error', err => {
      console.error('Connection error:', err.message);
    });

    return socket;
  } catch (error) {
    console.error('Error during socket connection setup:', error);
    return null;
  }
};

export default connectSocket;