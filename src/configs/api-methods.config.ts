import {AxiosResponse} from 'axios';
import httpClient from './axios.config';
import {HandleError} from '../errors/error-handler';

export const _get = async <T>(
  url: string,
  data?: any,
  headers?: any,
): Promise<T> => {
  const endpoint = url.split('/').filter(Boolean).pop();
  console.log(endpoint);

  try {
    if (data) {
      const params = new URLSearchParams();

      for (const [key, value] of Object.entries(data)) {
        if (value !== null) {
          Array.isArray(value)
            ? params.append(key, JSON.stringify(value))
            : params.append(key, (value as string | number).toString());
        }
      }

      url += `?${params}`;
      console.log('Concatenated url:', url);
    }
    let response: AxiosResponse<T, any>;
    response = await httpClient.get<T>(url, headers && headers);
    return response.data;
  } catch (error) {
    console.error(`${endpoint} fetching error:`, error);
    throw HandleError(error);
  }
};

export const _post = async <T>(
  url: string,
  data?: any,
  accessToken?: string,
): Promise<T> => {
  const endpoint = url.split('/').filter(Boolean).pop();
  console.log(endpoint);

  const headers: any = {};
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (data instanceof FormData) {
    headers['Content-Type'] = 'multipart/form-data';
  }

  try {
    let response: AxiosResponse<T, any>;
    response = await httpClient.post<T>(url, data && data, {headers});
    return response.data;
  } catch (error) {
    console.error(`${endpoint} request error: `, error);
    const handledError = HandleError(error);
    throw handledError;
  }
};

export const _patch = async <T>(url: string, data?: any): Promise<T> => {
  const endpoint = url.split('/').filter(Boolean).pop();
  console.log(endpoint);

  const headers: any = {};
  if (data instanceof FormData) {
    headers['Content-Type'] = 'multipart/form-data';
  }

  try {
    let response: AxiosResponse<T, any>;
    response = await httpClient.patch<T>(url, data && data, {headers});
    return response.data;
  } catch (error) {
    console.error(`${endpoint} patch error: `, error);
    throw HandleError(error);
  }
};

export const _delete = async <T>(url: string, data?: any, headers?: any) => {
  const endpoint = url.split('/').filter(Boolean).pop();
  console.log(endpoint);

  try {
    if (data) {
      url += '?';
      for (let key in data) {
        url = `${url}${key}=${data[key]}&`;
      }
      url = url.substring(0, url.length - 1);
    }
    let response: AxiosResponse<T, any>;
    response = await httpClient.delete<T>(url, headers && headers);
    return response.data;
  } catch (error) {
    console.error(`${endpoint} delete error: `, error);
    throw HandleError(error);
  }
};
