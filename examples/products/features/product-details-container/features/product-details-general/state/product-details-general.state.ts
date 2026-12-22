import { PageViewMode } from '@common/page-view-mode.model';

import { Category } from '@modules/categories';

import { Product } from '../../../../../models';

export interface ProductDetailsGeneralState {
  /** Product */
  productData: Pick<
    Product,
    | 'description'
    | 'categoryCode'
    | 'categoryName'
    | 'createdDate'
    | 'modifiedDate'
    | 'modifiedBy'
    | 'activationDate'
    | 'terminationDate'
    | 'timeoutInMinutes'
  > | null;
  /** List of available categories */
  categories: Pick<Category, 'code' | 'name'>[];
  /** Mode */
  mode: PageViewMode;
}
