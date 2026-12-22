import { Injectable } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';

import { ISODateFormatValidator } from '@common/validators';
import { dateRangeValidator } from '@common/validators/date-range.validator';

import { Product } from '../../../../../models';
import { PRODUCT_DESCRIPTION_MAX_LENGTH } from '../constants';
import { ProductDetailsFormGroup, ProductDetailsFormValue } from '../types';

@Injectable()
export class ProductDetailsFormService {
  readonly form: ProductDetailsFormGroup;

  constructor(private readonly formBuilder: NonNullableFormBuilder) {
    this.form = this.buildProductDetailsFormGroup();
  }

  private buildProductDetailsFormGroup(): ProductDetailsFormGroup {
    const defaultValues = ProductDetailsFormService.defaultValues(true);

    return this.formBuilder.group(
      {
        description: [
          defaultValues.description,
          [Validators.maxLength(PRODUCT_DESCRIPTION_MAX_LENGTH)],
        ],
        categoryCode: [
          { value: defaultValues.categoryCode, disabled: true },
          [Validators.required],
        ],
        activationDate: [
          defaultValues.activationDate,
          [Validators.required, ISODateFormatValidator()],
        ],
        terminationDate: [
          defaultValues.terminationDate,
          [Validators.required, ISODateFormatValidator()],
        ],
      },
      {
        validators: [dateRangeValidator('activationDate', 'terminationDate')],
      }
    );
  }

  enableFormControls(): void {
    if (!this.form.enabled) {
      this.form.enable();
    }
  }

  disableFormControls(): void {
    if (!this.form.disabled) {
      this.form.disable();
    }
  }

  enableCategorySelection(): void {
    if (!this.form.controls.categoryCode.enabled) {
      this.form.controls.categoryCode.enable();
    }
  }

  disableCategorySelection(): void {
    if (!this.form.controls.categoryCode.disabled) {
      this.form.controls.categoryCode.disable();
    }
  }

  patchProductDetailsFormValue(
    data: Pick<
      Product,
      'description' | 'categoryCode' | 'activationDate' | 'terminationDate' | 'timeoutInMinutes'
    >
  ): void {
    this.form.patchValue(ProductDetailsFormService.transformProductDataToFormValue(data));
  }

  static transformProductDataToFormValue(
    data: Pick<
      Product,
      'description' | 'categoryCode' | 'activationDate' | 'terminationDate' | 'timeoutInMinutes'
    > | null
  ): ProductDetailsFormValue {
    if (!data) {
      return this.defaultValues(false);
    }

    return {
      description: data.description || '',
      categoryCode: data.categoryCode,
      activationDate: data.activationDate,
      terminationDate: data.terminationDate,
    };
  }

  public static defaultValues(autoCalculateActivationDate: boolean): ProductDetailsFormValue {
    let dateStr: string = '';

    if (autoCalculateActivationDate) {
      const date = new Date();
      date.setUTCHours(0);
      date.setUTCMinutes(0);
      date.setUTCSeconds(0);
      date.setUTCMilliseconds(0);
      dateStr = date.toISOString();
    }

    return {
      description: '',
      categoryCode: '',
      activationDate: dateStr,
      terminationDate: '',
    };
  }
}
