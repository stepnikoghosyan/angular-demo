import { PartialStateUpdater } from '@ngrx/signals';

import { EMS_PAGINATION_PAGE_SIZE_OPTIONS } from '../pagination-default-values.constant';
import { IEmsPaginationState } from '../pagination-state.model';

/**
 * Sets pageSizeOptions for pagination state.
 *
 * @param pageSizeOptions Page size options for pagination {@link IEmsPaginationState.pagination.pageSizeOptions}
 */
function emsSetPaginationPageSizeOptions(
  pageSizeOptions: IEmsPaginationState['pagination']['pageSizeOptions'] = EMS_PAGINATION_PAGE_SIZE_OPTIONS
): PartialStateUpdater<IEmsPaginationState> {
  return (state) => ({
    pagination: {
      ...state.pagination,
      pageSizeOptions,
    },
  });
}

export { emsSetPaginationPageSizeOptions };
