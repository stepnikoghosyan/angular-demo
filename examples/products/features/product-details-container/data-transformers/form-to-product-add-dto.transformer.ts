import { AccessModeFormState } from '@modules/access-mode';

import { ProductCreateDto, ProductSubaccount } from '../../../models';
import { ProductDetailsAdditionalFormState } from '../features/product-details-additional';
import { ProductDetailsFormValue } from '../features/product-details-general';

export function transformFormValueToProductAddDto(
  accountNumber: string,
  generalTabFormValue: ProductDetailsFormValue,
  additionalTabFormValue: ProductDetailsAdditionalFormState['value'],
  accessModeTabFormValue: AccessModeFormState['value'],
  subaccounts: ProductSubaccount[] = []
): ProductCreateDto {
  return {
    accountNumber: accountNumber,
    description: generalTabFormValue.description || '',
    categoryCode: generalTabFormValue.categoryCode!,
    activationDate: generalTabFormValue.activationDate,
    terminationDate: generalTabFormValue.terminationDate,
    timeoutInMinutes: additionalTabFormValue.timeout,

    allowUsers: accessModeTabFormValue.allowUsers,
    maximumUsers: accessModeTabFormValue.maximumNumberOfUsers,

    subaccounts: {
      items: subaccounts.map((item) => ({ subaccountNumber: item.subaccountNumber })),
    },
  };
}
