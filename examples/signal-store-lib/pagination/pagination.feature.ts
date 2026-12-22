import { patchState, signalStoreFeature, withMethods, withState } from '@ngrx/signals';

import {
  EMS_PAGINATION_PAGE_SIZE,
  EMS_PAGINATION_PAGE_SIZE_OPTIONS,
} from './pagination-default-values.constant';
import { IEmsPaginationState } from './pagination-state.model';
import {
  emsSetPaginationPageIndex,
  emsSetPaginationPageSize,
  emsSetPaginationPageSizeOptions,
  emsSetPaginationTotalItems,
  emsUpdatePagination,
} from './updaters';

const defaultInitialState: IEmsPaginationState = {
  pagination: {
    pageIndex: 1,
    pageSize: EMS_PAGINATION_PAGE_SIZE,
    pageSizeOptions: EMS_PAGINATION_PAGE_SIZE_OPTIONS,
    totalItems: 0,
  },
};

function emsWithPagination(initialState?: Partial<IEmsPaginationState['pagination']>) {
  return signalStoreFeature(
    // Initial State
    withState<IEmsPaginationState>({ ...defaultInitialState, ...initialState }),

    // Methods
    withMethods((store) => ({
      updatePagination: (pagination: Partial<IEmsPaginationState['pagination']>) =>
        patchState(store, emsUpdatePagination(pagination)),
      setPaginationPageIndex: (pageIndex: IEmsPaginationState['pagination']['pageIndex']) =>
        patchState(store, emsSetPaginationPageIndex(pageIndex)),
      setPaginationPageSize: (pageSize: IEmsPaginationState['pagination']['pageSize']) =>
        patchState(store, emsSetPaginationPageSize(pageSize)),
      setPaginationPageSizeOptions: (
        pageSizeOptions: IEmsPaginationState['pagination']['pageSizeOptions']
      ) => patchState(store, emsSetPaginationPageSizeOptions(pageSizeOptions)),
      setPaginationTotalItems: (totalItems: IEmsPaginationState['pagination']['totalItems']) =>
        patchState(store, emsSetPaginationTotalItems(totalItems)),
    }))
  );
}

export { emsWithPagination };
