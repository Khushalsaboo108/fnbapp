import {showToast} from '../utils/functions';
import {AppError, BadRequestException} from './custom-errors';

export function HandleError(
  error: AppError | any,
  showPopup: boolean = false,
): any {
  if (!error.response) {
    const errorMessage = error.message || 'Network error occurred. Please check your connection.';
    if (showPopup) {
      showToast('error', errorMessage);
    }
    return {
      errors: [errorMessage],
      fieldErrors: [],
    };
  }

  switch (error.response.status) {
    case 400:
      if (error?.response?.data) {
        if (typeof error?.response?.data?.message === 'string') {
          showToast('error', error?.response?.data?.message);
        } else {
          const errorsArray = [];
          const errors = new BadRequestException(error?.response?.data.message);
          const parsedErrors = errors.getParsed();
          for (const err in parsedErrors) {
            errorsArray.push(errors.getError(err));
          }
          if (showPopup) {
            showToast('error', errorsArray.join(', '));
          }
        }
      } else {
        return {
          errors: ['Unknown error.'],
          fieldErrors: [],
        };
      }
      break;

    case 401:
      if (error?.response?.data) {
        if (typeof error?.response?.data?.message === 'string') {
          showToast('error', error?.response?.data?.message);
        } else {
          const errorsArray = [];
          const errors = new BadRequestException(error?.response?.data.message);
          const parsedErrors = errors.getParsed();
          for (const err in parsedErrors) {
            errorsArray.push(errors.getError(err));
          }
          if (showPopup) {
            showToast('error', errorsArray.join(', '));
          }
        }
      } else {
        return {
          errors: ['Unknown error.'],
          fieldErrors: [],
        };
      }
      break;

    case 403:
      if (error?.response?.data) {
        if (typeof error?.response?.data?.message === 'string') {
          showToast('error', error?.response?.data?.message);
        } else {
          const errorsArray = [];
          const errors = new BadRequestException(error?.response?.data.message);
          const parsedErrors = errors.getParsed();
          for (const err in parsedErrors) {
            errorsArray.push(errors.getError(err));
          }
          if (showPopup) {
            showToast('error', errorsArray.join(', '));
          }
        }
      } else {
        return {
          errors: ['Unknown error.'],
          fieldErrors: [],
        };
      }
      break;

    case 404:
      if (error?.response?.data) {
        if (typeof error?.response?.data?.message === 'string') {
          // showToast('error', error?.response?.data?.message);
        } else {
          const errorsArray = [];
          const errors = new BadRequestException(error?.response?.data.message);
          const parsedErrors = errors.getParsed();
          for (const err in parsedErrors) {
            errorsArray.push(errors.getError(err));
          }
          if (showPopup) {
            showToast('error', errorsArray.join(', '));
          }
        }
      } else {
        return {
          errors: ['Unknown error.'],
          fieldErrors: [],
        };
      }
      break;

    case 413:
      const msg413 = error?.response?.data?.message || 'File is too large. Please upload a smaller file.';
      showToast('error', msg413);
      return {
        errors: [msg413],
        fieldErrors: [],
      };

    case 500:
      if (error?.response?.data) {
        if (typeof error?.response?.data?.message === 'string') {
          // showToast('error', error?.response?.data?.message);
        } else {
          const errorsArray = [];
          const errors = new BadRequestException(error?.response?.data.message);
          const parsedErrors = errors.getParsed();
          for (const err in parsedErrors) {
            errorsArray.push(errors.getError(err));
          }
          if (showPopup) {
            showToast('error', errorsArray.join(', '));
          }
        }
      } else {
        return {
          errors: ['Unknown error.'],
          fieldErrors: [],
        };
      }
      break;

    default:
      if (showPopup) {
        showToast(
          'error',
          error?.response?.data?.message ?? 'An error has occurred.',
        );
      }
      return {
        errors: [error?.response?.data?.message ?? 'Unknown error occurred.'],
        fieldErrors: [],
      };
  }

  throw error;
}