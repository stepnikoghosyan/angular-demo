import { PartialStateUpdater } from '@ngrx/signals';
import { EntityId } from '@ngrx/signals/entities';

import { IEmsSelectedEntitiesState } from '../selected-entities-state.model';

/**
 * Adds given entity id to the list
 *
 * @param id Identifier of an entity {@link EntityId}
 */
function emsAddSelectedEntityId(id: EntityId): PartialStateUpdater<IEmsSelectedEntitiesState> {
  return (state) => {
    if (state.selectedEntityIds.includes(id)) {
      return {
        ...state,
      };
    }

    return {
      ...state,
      selectedEntityIds: [...state.selectedEntityIds, id],
    };
  };
}

export { emsAddSelectedEntityId };
