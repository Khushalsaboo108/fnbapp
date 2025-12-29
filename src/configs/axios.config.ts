import axios, {
  AxiosRequestConfig,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {BASE_URL} from '../constants/const';
import {AuthSession} from '../types/auth-session.type';
// import {jwtDecode, JwtPayload} from 'jwt-decode';

const httpClient = axios.create({
  baseURL: BASE_URL,
});

httpClient.interceptors.request.use(
  async (config: AxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    try {
      const storedSession = await AsyncStorage.getItem('AuthSession');
      if (storedSession) {
        const session: AuthSession = JSON.parse(storedSession);
        // const decodedToken: JwtPayload = jwtDecode(session.accessToken);
        if (!config.headers) {
          config.headers = {};
        }
        config.headers.Authorization = `Bearer ${session.refreshToken}`;
      }
      // console.log('Request Config:', config);
      return config as InternalAxiosRequestConfig;
    } catch (error) {
      console.error('Error retrieving auth session:', error);
      throw new AxiosError('Failed to retrieve authentication session.');
    }
  },
  (error: AxiosError) => {
    console.error('Request Interceptor Error:', error);
    return Promise.reject(error);
  },
);

export default httpClient;
