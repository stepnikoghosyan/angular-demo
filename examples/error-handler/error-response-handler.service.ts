import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';

import { ToastService } from '@controls/toast/toast.service';

import {
  ApiErrorResponse,
  ApiValidationError,
  EntityPropertyNameToFormControlNameMapping,
  FormFieldErrors,
} from './types';

export interface ErrorResponseHandlerConfig<
  EntityType = any,
  FormGroupType extends FormGroup = FormGroup,
> {
  apiErrorResponse: HttpErrorResponse;
  form?: FormGroupType;
  /**
   * @description Config used to map Entity property name to Form Control name.
   *
   * API error response used Entity property names to provide errors
   * */
  entityToFormControlNameMapping?: EntityPropertyNameToFormControlNameMapping<
    EntityType,
    FormGroupType
  >;
  /**
   * @description Config used to map HTTP status code to error message.
   *
   * Overrides {@link entityToFormControlNameMapping} config
   * */
  httpStatusCodeToErrorMessageMapping?: { [key in HttpStatusCode]?: string };
  /**
   * @description
   *
   * - if true - shows toast and/or unresolved form field errors with toast
   * - if false - returns toast and/or unresolved form field errors
   * - http status code based errors are always shown
   *
   * Unresolved form field error: errors where there's PropertyName and Message, but cannot map to FormControlName
   * */
  autoShowUnresolvedErrorsInToast?: boolean;
}

function convertToCamelCase<T = string>(value: string | null | undefined): T | null {
  if (!value) {
    return null;
  }

  return value
    .replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, '') as T;
}

@Injectable({ providedIn: 'root' })
export class ErrorResponseHandlerService {
  constructor(private readonly toastService: ToastService) {}

  applyErrors<EntityType = any, FormGroupType extends FormGroup = FormGroup>(
    data: ErrorResponseHandlerConfig<EntityType, FormGroupType>
  ): { detailsMessage?: string; additionalMessages: string[] } | null | undefined {
    const {
      apiErrorResponse,
      form,
      entityToFormControlNameMapping,
      autoShowUnresolvedErrorsInToast,
    } = data;

    const { formFieldErrors, toastErrors } = this.convertApiResponseToErrorModel<
      EntityType,
      FormGroupType
    >({
      apiErrorResponse,
      form,
      entityToFormControlNameMapping: entityToFormControlNameMapping,
    } as any);

    const formFieldErrorsGrouped =
      this.groupErrorMessagesByFormControlName<FormGroupType>(formFieldErrors);

    let formErrorsAreAppliedSuccessfully = false;
    if (form) {
      formErrorsAreAppliedSuccessfully = this.applyErrorsToFormGroup(form, formFieldErrorsGrouped);
    }

    if (!formErrorsAreAppliedSuccessfully) {
      this.showToastMessages({
        responseStatusCode: apiErrorResponse.status,
        httpStatusCodeToErrorMessageMapping: data.httpStatusCodeToErrorMessageMapping,
        detailsMessage: toastErrors.detailsMessage,
        toastErrors: toastErrors.additionalMessages,
        autoShowUnresolvedErrorsInToast: data.autoShowUnresolvedErrorsInToast,
      });
    }

    if (!formErrorsAreAppliedSuccessfully && !autoShowUnresolvedErrorsInToast) {
      return toastErrors;
    }

    return;
  }

  private convertApiResponseToErrorModel<EntityType, FormGroupType extends FormGroup>(
    data: Omit<ErrorResponseHandlerConfig, 'autoShowUnresolvedErrorsInToast'>
  ): {
    formFieldErrors: FormFieldErrors<FormGroupType>[];
    toastErrors: { detailsMessage?: string; additionalMessages: string[] };
  } {
    const apiErrors: ApiErrorResponse = data.apiErrorResponse.error;
    if (!apiErrors) {
      return {
        formFieldErrors: [],
        toastErrors: {
          additionalMessages: [],
        },
      };
    }

    const formFieldErrors: FormFieldErrors<FormGroupType>[] = [];
    const toastMessages: string[] = [];

    // Convert API response to local error model
    ((!!apiErrors.errors && apiErrors.errors.length && apiErrors.errors) || []).forEach((error) => {
      const converted = this.convertApiErrorItemToFormFieldErrors<EntityType, FormGroupType>(
        error,
        data.form as any,
        data.entityToFormControlNameMapping as any
      );

      if (!converted) {
        return;
      }

      if (converted.formFieldError) {
        formFieldErrors.push(converted.formFieldError);
      } else if (converted.toastError) {
        toastMessages.push(converted.toastError);
      }
    });

    return {
      formFieldErrors,
      toastErrors: {
        detailsMessage: apiErrors.detail || undefined,
        additionalMessages: toastMessages,
      },
    };
  }

  private convertApiErrorItemToFormFieldErrors<EntityType, FormGroupType extends FormGroup>(
    apiErrorItem: ApiValidationError,
    form?: FormGroupType,
    mapping?: EntityPropertyNameToFormControlNameMapping<EntityType, FormGroupType>
  ): {
    formFieldError?: FormFieldErrors<FormGroupType>;
    toastError?: string;
  } | null {
    if (!form) {
      return null;
    }

    // No way to calculate error message
    if (!apiErrorItem.propertyName && !apiErrorItem.errorMessage) {
      return null;
    }

    // Toast message, no propertyName to map to form control
    if (apiErrorItem.errorMessage && !apiErrorItem.propertyName) {
      return {
        toastError: apiErrorItem.errorMessage,
      };
    }

    let formControlDetails: ReturnType<ErrorResponseHandlerService['getFormControlByPropertyName']>;

    if (!mapping) {
      // Try with PropertyName
      formControlDetails = this.getFormControlByPropertyName(
        form,
        apiErrorItem.propertyName,
        null,
        false
      );
      // Try with PropertyName camelCase
      if (!formControlDetails) {
        formControlDetails = this.getFormControlByPropertyName(
          form,
          apiErrorItem.propertyName,
          null,
          true
        );
      }

      // Api error property name and form control name match -> FormFieldError
      if (formControlDetails) {
        return {
          formFieldError: {
            formControlName: formControlDetails.formControlName,
            messages: [apiErrorItem.errorMessage!],
          },
        };
      } else {
        // Api error property name and form control name do NOT match -> Toast message
        return { toastError: `${apiErrorItem.propertyName}: ${apiErrorItem.errorMessage!}` };
      }
    }

    // Try with PropertyName
    formControlDetails = this.getFormControlByPropertyName<EntityType, FormGroupType>(
      form,
      apiErrorItem.propertyName,
      mapping,
      false
    );
    // Try with PropertyName camcelCase
    if (!formControlDetails) {
      formControlDetails = this.getFormControlByPropertyName<EntityType, FormGroupType>(
        form,
        apiErrorItem.propertyName,
        mapping,
        true
      );
    }

    // Form field error - can map propertyName to form control name
    if (formControlDetails) {
      return {
        formFieldError: {
          formControlName: formControlDetails.formControlName,
          messages: [apiErrorItem.errorMessage!],
        },
      };
    }

    // Toast message - there's "propertyName", but cannot map to form control name
    return {
      toastError: `${apiErrorItem.propertyName}: ${apiErrorItem.errorMessage!}`,
    };
  }

  private groupErrorMessagesByFormControlName<FormGroupType extends FormGroup>(
    errors: FormFieldErrors<FormGroupType>[]
  ): FormFieldErrors<FormGroupType>[] {
    if (!errors || !errors.length) {
      return [];
    }

    const groupedObj: { [key: string]: FormFieldErrors<FormGroupType> } = {};

    errors.forEach((item) => {
      if (groupedObj[item.formControlName as string]) {
        groupedObj[item.formControlName as string].messages.push(...item.messages);
      } else {
        groupedObj[item.formControlName as string] = item;
      }
    });

    return Object.values(groupedObj);
  }

  private applyErrorsToFormGroup<FormGroupType extends FormGroup>(
    form: FormGroupType,
    errors: FormFieldErrors<FormGroupType>[]
  ): boolean {
    if (!errors || !errors.length) {
      return false;
    }

    let errorsAreAppliedSuccessfully = false;

    for (const error of errors) {
      const control = form.get(error.formControlName as any);
      if (!control) {
        console.warn('could not find control with name', error.formControlName, 'formGroup:', form);
        continue;
      }

      const ngErrors: { [key: string]: string } = {};

      for (const msg of error.messages) {
        ngErrors[msg] = msg;
      }

      control.setErrors(ngErrors);
      errorsAreAppliedSuccessfully = true;
    }

    return errorsAreAppliedSuccessfully;
  }

  private showToastMessages(data: {
    responseStatusCode: HttpStatusCode;
    autoShowUnresolvedErrorsInToast: ErrorResponseHandlerConfig['autoShowUnresolvedErrorsInToast'];
    httpStatusCodeToErrorMessageMapping: ErrorResponseHandlerConfig['httpStatusCodeToErrorMessageMapping'];
    detailsMessage?: string;
    toastErrors?: string[]; // Errors which do not have "propertyName" value (it's null)
  }): void {
    const autoShowUnresolvedErrorsInToast =
      typeof data.autoShowUnresolvedErrorsInToast === 'boolean'
        ? data.autoShowUnresolvedErrorsInToast
        : true;

    if (
      ((data.toastErrors && data.toastErrors.length) || data.detailsMessage) &&
      autoShowUnresolvedErrorsInToast
    ) {
      const messageDetails = this.getToastMessageDetails(
        data.toastErrors,
        data.detailsMessage,
        data.responseStatusCode
      );

      if (messageDetails) {
        this.toastService.error(messageDetails.message, 'Error', false, {
          enableHtml: messageDetails.multiline,
        });
        return;
      }
    }

    // Default message by http status code
    const httpStatusCodeBasedMessage =
      (data.httpStatusCodeToErrorMessageMapping &&
        data.httpStatusCodeToErrorMessageMapping[data.responseStatusCode]) ||
      undefined;

    if (httpStatusCodeBasedMessage) {
      this.toastService.error(httpStatusCodeBasedMessage, 'Error', false);
    } else {
      if (data.responseStatusCode >= HttpStatusCode.InternalServerError) {
        this.toastService.error('Internal Server Error', 'Error');
      } else if (data.responseStatusCode >= HttpStatusCode.BadRequest) {
        if (data.responseStatusCode === HttpStatusCode.NotFound) {
          this.toastService.error('Resource Not Found', 'Error');
        } else if (data.responseStatusCode === HttpStatusCode.MethodNotAllowed) {
          this.toastService.error('Method Not Allowed', 'Error');
        } else {
          this.toastService.error('Unknown error occurred');
        }
      } else {
        this.toastService.error('Unknown error occurred');
      }
    }
  }

  private getToastMessageDetails(
    errors?: string[],
    details?: string,
    responseStatusCode?: HttpStatusCode
  ): { multiline: boolean; message: string } | null {
    if (responseStatusCode === HttpStatusCode.NotFound) {
      return null;
    }

    if (!errors || !errors.length) {
      return !!details ? { multiline: false, message: details } : null;
    }

    return errors.length > 1
      ? {
          multiline: true,
          message: `<ul class="pl-3">${errors.map((item) => `<li>${item}</li>`)}</ul>`,
        }
      : { multiline: false, message: errors[0] };
  }

  private getFormControlByPropertyName<EntityType, FormGroupType extends FormGroup>(
    form?: FormGroupType,
    propertyName: ApiValidationError['propertyName'] = null,
    mapping: EntityPropertyNameToFormControlNameMapping<EntityType, FormGroupType> | null = null,
    camelCase: boolean = false
  ): { control: AbstractControl; formControlName: string } | null {
    if (!form || !propertyName) {
      return null;
    }

    const _propertyName: keyof EntityType | null = camelCase
      ? convertToCamelCase<keyof EntityType>(propertyName)
      : (propertyName as keyof EntityType);

    if (!_propertyName) {
      return null;
    }

    const formControlNameGetter = !!mapping
      ? mapping[_propertyName] || _propertyName
      : _propertyName;
    if (!formControlNameGetter) {
      return null;
    }

    const formControlName =
      typeof formControlNameGetter === 'function'
        ? formControlNameGetter(_propertyName)
        : formControlNameGetter;

    return formControlName && form.get(formControlName as string)
      ? {
          control: form.get(formControlName as string)!,
          formControlName: formControlName as string,
        }
      : null;
  }
}
