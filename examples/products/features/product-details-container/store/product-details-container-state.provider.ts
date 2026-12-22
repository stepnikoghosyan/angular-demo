import { FactoryProvider } from '@angular/core';

import { INITIAL_STATE_TOKEN } from '@ngrx/component-store';

import { CallState } from '@common/call-state';
import { PageViewMode } from '@common/page-view-mode.model';

import { ProductDetailsContainerState } from './product-details-container.state';

function createInitialState(): ProductDetailsContainerState {
  return {
    product: null,
    accountNumber: '',
    source: null,
    terminationDate: '',
    generalTabFormState: null,
    additionalTabFormState: null,
    accessModeTabFormState: null,
    paymentStatusTabFormState: null,
    subaccounts: [],
    mode: PageViewMode.View,
    callState: CallState.Initial,
    hasUnsavedChanges: false,
    modifiedBy: '',
    createdDate: '',
    modifiedDate: '',
  };
}

export const PRODUCT_DETAILS_CONTAINER_STATE_PROVIDER: FactoryProvider = {
  provide: INITIAL_STATE_TOKEN,
  useFactory: createInitialState,
};
