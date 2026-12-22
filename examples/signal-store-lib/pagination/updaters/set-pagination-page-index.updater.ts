import { PartialStateUpdater } from '@ngrx/signals';

import { IEmsPaginationState } from '../pagination-state.model';

/**
 * Sets page index value for pagination state
 *
 * @param pageIndex Page index for pagination {@link IEmsPaginationState.pagination.pageIndex}
 */
function emsSetPaginationPageIndex(
  pageIndex: IEmsPaginationState['pagination']['pageIndex'] = 1
): PartialStateUpdater<IEmsPaginationState> {
  return (state) => ({
    pagination: {
      ...state.pagination,
      pageIndex,
    },
  });
}

export { emsSetPaginationPageIndex };
