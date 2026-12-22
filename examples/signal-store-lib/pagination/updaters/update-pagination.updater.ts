import { PartialStateUpdater } from '@ngrx/signals';

import { IEmsPaginationState } from '../pagination-state.model';

/**
 * Updates the pagination state with the provided values. Supports partial updates.
 *
 * @param pagination Pagination state {@link IEmsPaginationState.pagination}
 */
function emsUpdatePagination(
  pagination: Partial<IEmsPaginationState['pagination']>
): PartialStateUpdater<IEmsPaginationState> {
  return (state) => ({
    pagination: {
      ...state.pagination,
      ...pagination,
    },
  });
}

export { emsUpdatePagination };
