import { FactoryProvider } from '@angular/core';

import { INITIAL_STATE_TOKEN } from '@ngrx/component-store';

import { PageViewMode } from '@common/page-view-mode.model';

import { ProductDetailsGeneralState } from './product-details-general.state';

function createInitialState(): ProductDetailsGeneralState {
  return {
    productData: null,
    categories: [],
    mode: PageViewMode.View,
  };
}

export const PRODUCT_DETAILS_GENERAL_STATE_PROVIDER: FactoryProvider = {
  provide: INITIAL_STATE_TOKEN,
  useFactory: createInitialState,
};
