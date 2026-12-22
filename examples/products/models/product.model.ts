import { PaymentStatus } from '@modules/payment-status';
import { ProductVariant } from '@modules/product-variants/models';

import { ProductSubaccount } from './product-subaccount.model';

export interface Product {
  id: number;
  number: string;
  description?: string;
  accountNumber: string;
  categoryCode: string;
  categoryName: string;
  isActive: boolean;
  source: string | null;
  concurrentUsers: number;
  createdDate: string;
  activationDate: string;
  terminationDate: string;
  timeoutInMinutes: number;
  modifiedDate: string;
  modifiedBy: string;
  allowUsers: boolean;
  maximumUsers: number;
  variants?: ProductVariant[];
  subaccounts: { items: ProductSubaccount[] };
  currentNumberUsers: number;
  paymentStatus: PaymentStatus;
  paymentStatusComment: string;
}
