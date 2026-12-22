import { ValidationMessageConfig, ValidationMessageType } from '@controls/form-error-message';

import { PRODUCT_MAX_TIMEOUT, PRODUCT_MIN_TIMEOUT } from '../constants';

export const MIN_MAX_VALIDATION_MESSAGE_CONFIG: ValidationMessageConfig = {
  max: {
    type: ValidationMessageType.Text,
    factory: (data) => {
      let errorMessage = `${data.fieldName} value should be less than ${data.errors['max'].max}`;
      if (data.fieldName === 'Timeout') {
        errorMessage = `The timeout should be between ${PRODUCT_MIN_TIMEOUT} and ${PRODUCT_MAX_TIMEOUT}`;
      }

      return errorMessage;
    },
  },
  min: {
    type: ValidationMessageType.Text,
    factory: (data) => {
      let errorMessage = `The ${data.fieldName} value should be more than ${data.errors['min'].min}`;
      if (data.fieldName === 'Timeout') {
        errorMessage = `The timeout should be between ${PRODUCT_MIN_TIMEOUT} and ${PRODUCT_MAX_TIMEOUT}`;
      }

      return errorMessage;
    },
  },
};
