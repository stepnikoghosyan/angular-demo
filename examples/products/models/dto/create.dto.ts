import { ProductSubaccountDto } from './subaccount.dto';

export interface ProductCreateDto {
  description?: string;
  accountNumber: string;
  categoryCode: string;
  activationDate: string;
  terminationDate: string;
  timeoutInMinutes: number;
  allowUsers: boolean;
  maximumUsers: number;
  subaccounts: {
    items: ProductSubaccountDto[];
  };
}
