import { patchState, signalStoreFeature, withMethods, withState } from '@ngrx/signals';

import type { EmsFiltersState } from './filters-state.model';
import { emsUpdateFilters, emsResetFilters } from './filters.updaters';

export function emsWithFilters<T = unknown>(initialState: EmsFiltersState<T>['filters']) {
  return signalStoreFeature(
    withState<EmsFiltersState<T>>({ filters: initialState }),
    withMethods((store) => ({
      emsUpdateFilters: (filters: Partial<EmsFiltersState<T>['filters']>) =>
        patchState(store, emsUpdateFilters(filters)),
      emsResetFilters: (filters: EmsFiltersState<T>['filters']) =>
        patchState(store, emsResetFilters(filters)),
    }))
  );
}
