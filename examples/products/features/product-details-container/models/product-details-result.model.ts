import { Product } from '../../../models';

export enum ProductDetailsResultType {
  Created = 'Created',
  Updated = 'Updated',
  Deleted = 'Deleted',
  OpenEditDialog = 'OpenEditDialog',
}

export type ProductDetailsResultData = {
  type: ProductDetailsResultType;
  productId?: Product['id'];
} | null;
