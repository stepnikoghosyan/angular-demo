import { CallState } from '@common/call-state';
import { PageViewMode } from '@common/page-view-mode.model';

import { AccessModeFormState } from '@modules/access-mode';
import { PaymentStatusFormState } from '@modules/payment-status';

import { Product, ProductSubaccount } from '../../../models';
import { ProductDetailsAdditionalFormState } from '../features/product-details-additional';
import { ProductDetailsFormState } from '../features/product-details-general';

export interface ProductDetailsContainerState {
  /** Selected Product ID {@link Product.id}*/
  productId?: Product['id'];
  /** Product */
  product: Product | null;
  /** Account Number for selected Product {@link Account.number}*/
  accountNumber: string;
  /** Product source */
  source: Product['source'];
  /** Termination date for Product */
  terminationDate: Product['terminationDate'];
  /** General tab form values **/
  generalTabFormState: ProductDetailsFormState | null;
  /** Additional tab values **/
  additionalTabFormState: ProductDetailsAdditionalFormState | null;
  /** Access Mode tab values **/
  accessModeTabFormState: AccessModeFormState | null;
  /** Payment Status tab values **/
  paymentStatusTabFormState: PaymentStatusFormState | null;
  /** Subaccounts */
  subaccounts: ProductSubaccount[];
  /** Loading state */
  callState: CallState;
  /** Has unsaved changes */
  hasUnsavedChanges: boolean;
  /** Name of the user who made the last modification. */
  modifiedBy: string;
  /** Date and time of creation. */
  createdDate: string;
  /** Date and time of last modification. */
  modifiedDate: string;
  /** Shows if page is in view, create or edit mode */
  mode: PageViewMode;
}
