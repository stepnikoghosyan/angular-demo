import type { PartialStateUpdater } from '@ngrx/signals';
import { isEqual } from 'lodash-es';

import type { EmsFiltersState } from './filters-state.model';

export function emsUpdateFilters<T = unknown>(
  filters: Partial<EmsFiltersState<T>['filters']>
): PartialStateUpdater<EmsFiltersState<T>> {
  return (state) => {
    if (isEqual(filters, state.filters)) {
      return state;
    }

    return {
      filters: {
        ...state.filters,
        ...filters,
      },
    };
  };
}

export function emsResetFilters<T = unknown>(
  initialValue: EmsFiltersState<T>['filters']
): PartialStateUpdater<EmsFiltersState<T>> {
  return (state) => {
    if (isEqual(initialValue, state.filters)) {
      return state;
    }

    return {
      filters: {
        ...initialValue,
      },
    };
  };
}
