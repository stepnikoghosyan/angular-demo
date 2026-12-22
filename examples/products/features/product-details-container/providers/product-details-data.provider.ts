import { InjectionToken } from '@angular/core';

import { Observable } from 'rxjs';

import { SaveButtonTypes } from '@controls/buttons/save-button';

import { PageViewMode } from '@common/page-view-mode.model';

import { Product } from '../../../models';

export const PRODUCT_DETAILS_DATA = new InjectionToken<ProductDetailsData>('PRODUCT_DETAILS_DATA');

/** Represents data that should be passed to Product Details Container */
export interface ProductDetailsData {
  /** Save button to display {@link SaveButtonTypes} */
  saveButtonType: SaveButtonTypes;
  /** Product Id (observable) {@link Product.id} */
  productId$?: Observable<Product['id']>;
  /** Page View Mode */
  mode: PageViewMode;
  /** Account number for Add */
  accountNumber$?: Observable<string>;
}
