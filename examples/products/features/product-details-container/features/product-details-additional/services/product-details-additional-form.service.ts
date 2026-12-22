import { Injectable } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';

import { Product } from '../../../../../models';
import { PRODUCT_MIN_TIMEOUT, PRODUCT_MAX_TIMEOUT } from '../constants';
import { ProductDetailsAdditionalFormGroup, ProductDetailsAdditionalFormValue } from '../types';

@Injectable()
export class ProductDetailsAdditionalFormService {
  readonly form: ProductDetailsAdditionalFormGroup;

  constructor(private readonly formBuilder: NonNullableFormBuilder) {
    this.form = this.buildProductDetailsAdditionalFormGroup();
  }

  private buildProductDetailsAdditionalFormGroup(): ProductDetailsAdditionalFormGroup {
    const defaultValues = ProductDetailsAdditionalFormService.defaultValues(true);

    return this.formBuilder.group({
      timeout: [
        defaultValues.timeout,
        [
          Validators.required,
          Validators.min(PRODUCT_MIN_TIMEOUT),
          Validators.max(PRODUCT_MAX_TIMEOUT),
        ],
      ],
    });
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

  patchProductDetailsAdditionalFormValue(data: Pick<Product, 'timeoutInMinutes'>): void {
    this.form.patchValue(ProductDetailsAdditionalFormService.transformProductDataToFormValue(data));
  }

  static transformProductDataToFormValue(
    data: Pick<Product, 'timeoutInMinutes'> | null
  ): ProductDetailsAdditionalFormValue {
    if (!data) {
      return this.defaultValues(false);
    }

    return {
      timeout: data.timeoutInMinutes,
    };
  }

  public static defaultValues(
    autoCalculateActivationDate: boolean
  ): ProductDetailsAdditionalFormValue {
    let timeout: number = 0;

    if (autoCalculateActivationDate) {
      timeout = 10;
    }

    return {
      timeout,
    };
  }
}
