import { PartialStateUpdater } from '@ngrx/signals';

import { IEmsPaginationState } from '../pagination-state.model';

/**
 * Sets totalItems value for pagination state.
 * @param totalItems Total items of the pagination {@link IEmsPaginationState.pagination.totalItems}
 */
function emsSetPaginationTotalItems(
  totalItems: IEmsPaginationState['pagination']['totalItems']
): PartialStateUpdater<IEmsPaginationState> {
  return (state) => ({
    pagination: {
      ...state.pagination,
      totalItems,
    },
  });
}

export { emsSetPaginationTotalItems };
