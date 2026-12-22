import { FormControl, FormGroup } from '@angular/forms';

import { Product } from '../../../../../models';

/** Represents value type for {@link ProductDetailsAdditionalFormGroup} */
export interface ProductDetailsAdditionalFormValue {
  /** Form value type for Product Timeout {@link Product.timeoutInMinutes} */
  timeout: Product['timeoutInMinutes'];
}

/** Represents FormGroup type for Product {@link Product} */
export interface ProductDetailsAdditionalFormGroup
  extends FormGroup<{
    /** FormControl type for Product Timeout {@link Product.timeoutInMinutes} */
    timeout: FormControl<ProductDetailsAdditionalFormValue['timeout']>;
  }> {}

/** Form state containing all required info about the form */
export interface ProductDetailsAdditionalFormState {
  /** Value of the form */
  value: ProductDetailsAdditionalFormValue;
  /** Shows if form is valid or not */
  valid: boolean;
  /** Shows form dirty state */
  dirty: boolean;
}
