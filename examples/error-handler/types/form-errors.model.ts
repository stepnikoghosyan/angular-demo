import { FormGroup } from '@angular/forms';

/**
 *  @summary Represents errors object for a form control
 *
 *  @description
 *
 *  - key: propertyName - name of form control
 *  - value: error message from API
 *  */
export type FormFieldErrors<T extends FormGroup> = {
  formControlName: keyof T['controls'];
  messages: string[];
};

export type ErrorModel<T extends FormGroup> = FormFieldErrors<T>[] | string;

export type EntityPropertyNameToFormControlNameMapping<
  EntityType = any,
  FormGroupType extends FormGroup = FormGroup,
> = {
  [key in keyof EntityType]?:
    | keyof FormGroupType['controls']
    | ((propertyName: keyof EntityType) => keyof FormGroupType['controls']);
};
