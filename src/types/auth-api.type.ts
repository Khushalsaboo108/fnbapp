import {AuthSession} from './auth-session.type';

export interface IRegisterResponse {
  message: string;
}

export interface ILoginResponse {
  message: string;
  tokens: AuthSession;
}

export interface IVerifyEmailResponse {
  message: string;
  tokens: AuthSession;
}

export interface IForgotPasswordResponse {
  message: string;
}

export interface IResetPasswordResponse {
  message: string;
}
