import { AccessModeFormState } from '@modules/access-mode';
import { PaymentStatusFormState } from '@modules/payment-status';

import { ProductSubaccount } from '../../../models';
import { ProductDetailsAdditionalFormState } from '../features/product-details-additional';
import { ProductDetailsFormState } from '../features/product-details-general';

export function transformStateDataToChangeTrackingInput(
  generalTabFormValue: ProductDetailsFormState['value'],
  additionalTabFormValue: ProductDetailsAdditionalFormState['value'],
  accessModeTabFormValue: AccessModeFormState['value'],
  paymentStatusTabFormValue: PaymentStatusFormState['value'] | null | undefined,
  subaccounts: ProductSubaccount[] | null | undefined
) {
  return [
    generalTabFormValue,
    additionalTabFormValue,
    accessModeTabFormValue,
    paymentStatusTabFormValue,
    (subaccounts || []).sort((a, b) => a.subaccountNumber.localeCompare(b.subaccountNumber)),
  ];
}
