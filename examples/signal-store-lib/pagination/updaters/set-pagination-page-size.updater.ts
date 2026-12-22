import { PartialStateUpdater } from '@ngrx/signals';

import { EMS_PAGINATION_PAGE_SIZE } from '../pagination-default-values.constant';
import { IEmsPaginationState } from '../pagination-state.model';

/**
 * Sets pageSize value for pagination state.
 *
 * @param pageSize Page size for pagination {@link IEmsPaginationState.pagination.pageSize}
 */
function emsSetPaginationPageSize(
  pageSize: IEmsPaginationState['pagination']['pageSize'] = EMS_PAGINATION_PAGE_SIZE
): PartialStateUpdater<IEmsPaginationState> {
  return (state) => {
    const { pageIndex, totalItems } = state.pagination;

    let pageIndexCalculated = pageIndex;

    const totalPages = Math.ceil(totalItems / pageSize);
    if (pageIndex > totalPages) {
      pageIndexCalculated = 1;
    }

    return {
      pagination: {
        ...state.pagination,
        pageIndex: pageIndexCalculated,
        pageSize,
      },
    };
  };
}

export { emsSetPaginationPageSize };
