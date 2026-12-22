import { EntityId } from '@ngrx/signals/entities';

import { IEmsSelectedEntitiesState } from '../selected-entities-state.model';

/**
 * Replaces the current list of selected ids with provided list
 *
 * @param ids List of entity identifiers
 */
function emsSetSelectedEntityIds(ids: EntityId[] = []): IEmsSelectedEntitiesState {
  return {
    selectedEntityIds: ids,
  };
}

export { emsSetSelectedEntityIds };
