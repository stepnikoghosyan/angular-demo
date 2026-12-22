import { FormControl, FormGroup } from '@angular/forms';

import { Product } from '../../../../../models';

/** Represents value type for {@link ProductDetailsFormGroup} */
export interface ProductDetailsFormValue {
  /** Form value type for Product Description {@link Product.description} */
  description?: Product['description'];
  /** Form value type for Category Code {@link Product.categoryCode} */
  categoryCode?: Product['categoryCode'];
  /** Form value type for Product Activation Date {@link Product.activationDate} */
  activationDate: Product['activationDate'];
  /** Form value type for Product Termination Date {@link Product.terminationDate} */
  terminationDate: Product['terminationDate'];
}

/** Represents FormGroup type for Product {@link Product} */
export interface ProductDetailsFormGroup
  extends FormGroup<{
    /** FormControl type for Product Description {@link Product.description} */
    description: FormControl<ProductDetailsFormValue['description']>;
    /** FormControl type for Category Code {@link Product.categoryCode} */
    categoryCode: FormControl<ProductDetailsFormValue['categoryCode']>;
    /** FormControl type for Product Activation Date {@link Product.activationDate} */
    activationDate: FormControl<ProductDetailsFormValue['activationDate']>;
    /** FormControl type for Product Termination Date {@link Product.terminationDate} */
    terminationDate: FormControl<ProductDetailsFormValue['terminationDate']>;
  }> {}

/** Form state containing all required info about the form */
export interface ProductDetailsFormState {
  /** Value of the form */
  value: ProductDetailsFormValue;
  /** Shows if form is valid or not */
  valid: boolean;
  /** Shows form dirty state */
  dirty: boolean;
}
