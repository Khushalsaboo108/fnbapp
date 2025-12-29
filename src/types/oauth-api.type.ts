import {AuthSession} from './auth-session.type';

export type TOAuthType = 'google' | 'facebook' | 'apple';

export interface IOAuthResponse {
  message: string;
  tokens: AuthSession;
}
