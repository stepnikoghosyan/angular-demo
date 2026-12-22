import { patchState, signalStoreFeature, withMethods, withState } from '@ngrx/signals';

import { IEmsSortingState } from './sorting-state.model';
import { emsSetSorting } from './updaters';

const initialState: IEmsSortingState = {
  sorting: null,
};

function emsWithSorting<SortByEnum extends string = any>() {
  return signalStoreFeature(
    // Initial State
    withState<IEmsSortingState<SortByEnum>>(initialState),

    // Methods
    withMethods((store) => ({
      setSorting: (sorting: IEmsSortingState<SortByEnum>['sorting']) =>
        patchState(store, emsSetSorting(sorting)),
    }))
  );
}

export { emsWithSorting };
