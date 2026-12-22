import { SortOrder } from '@common/sort-order';

// TODO: make generic
export interface SortingParams {
  column: string;
  sortOrder: SortOrder;
}

export interface ApiSortingParams {
  field: string;
  order: SortOrder;
}
