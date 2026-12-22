import { EmsSortOrder } from './types';

interface IEmsSortingState<SortByEnum extends string = any> {
  sorting: {
    sortBy: SortByEnum;
    sortOrder: EmsSortOrder;
  } | null;
}

export type { IEmsSortingState };
