import { PartialStateUpdater } from '@ngrx/signals';

import { IEmsSortingState } from '../sorting-state.model';

/**
 * Updates the sorting state with the provided values. Does not support partial updates.
 *
 * @param sorting Sorting state {@link IEmsSortingState.sorting}
 */
function emsSetSorting<SortByEnum extends string = any>(
  sorting: IEmsSortingState<SortByEnum>['sorting']
): PartialStateUpdater<IEmsSortingState<SortByEnum>> {
  return () => ({
    sorting,
  });
}

export { emsSetSorting };
