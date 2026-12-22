import { PaymentStatus } from '@modules/payment-status';

import { ProductSubaccountDto } from './subaccount.dto';

export interface UpdateProductDto {
  description?: string;
  activationDate: string;
  terminationDate: string;
  timeoutInMinutes: number;

  allowUsers: boolean;
  maximumUsers: number;

  paymentStatus: PaymentStatus;
  paymentStatusComment: string;

  subaccounts: {
    items: ProductSubaccountDto[];
  };
}
