import type { IEmsPaginationState } from './pagination-state.model';
import { emsWithPagination } from './pagination.feature';
import {
  emsSetPaginationPageSizeOptions,
  emsSetPaginationPageIndex,
  emsUpdatePagination,
  emsSetPaginationPageSize,
  emsSetPaginationTotalItems,
} from './updaters';

export {
  emsSetPaginationPageSizeOptions,
  emsSetPaginationPageIndex,
  emsUpdatePagination,
  emsSetPaginationPageSize,
  emsSetPaginationTotalItems,
  emsWithPagination,
};
export type { IEmsPaginationState };
