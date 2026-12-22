import { AccessModeFormState } from '@modules/access-mode';
import { PaymentStatusFormState } from '@modules/payment-status';

import { ProductSubaccount, UpdateProductDto } from '../../../models';
import { ProductDetailsAdditionalFormState } from '../features/product-details-additional';
import { ProductDetailsFormValue } from '../features/product-details-general';

export function transformFormValueToProductUpdateDto(
  generalTabFormValue: ProductDetailsFormValue,
  additionalTabFormValue: ProductDetailsAdditionalFormState['value'],
  accessModeTabFormValue: AccessModeFormState['value'],
  paymentStatusTabFormValue: PaymentStatusFormState['value'],
  subaccounts: ProductSubaccount[] = []
): UpdateProductDto {
  return {
    description: generalTabFormValue.description || '',
    activationDate: generalTabFormValue.activationDate,
    terminationDate: generalTabFormValue.terminationDate,
    timeoutInMinutes: additionalTabFormValue.timeout,

    allowUsers: accessModeTabFormValue.allowUsers,
    maximumUsers: accessModeTabFormValue.maximumNumberOfUsers,

    paymentStatus: paymentStatusTabFormValue.paymentStatus,
    paymentStatusComment: paymentStatusTabFormValue.paymentStatusComment,

    subaccounts: {
      items: subaccounts.map((item) => ({ subaccountNumber: item.subaccountNumber })),
    },
  };
}
