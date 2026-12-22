import { PaymentStatus } from '@modules/payment-status';

import { ProductStatus } from '../models';

export function getProductStatus(isActive: boolean, paymentStatus: PaymentStatus): ProductStatus {
  if (paymentStatus === PaymentStatus.Suspended) {
    return ProductStatus.Suspended;
  }
  return isActive ? ProductStatus.Active : ProductStatus.Inactive;
}
