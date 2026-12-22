import { PartialStateUpdater } from '@ngrx/signals';
import { EntityId } from '@ngrx/signals/entities';

import { IEmsSelectedEntitiesState } from '../selected-entities-state.model';

/**
 * Removes given entity id from the list
 *
 * @param id Identifier of an entity {@link EntityId}
 */
function emsRemoveSelectedEntityId(id: EntityId): PartialStateUpdater<IEmsSelectedEntitiesState> {
  return (state) => {
    if (!state.selectedEntityIds.includes(id)) {
      return {
        ...state,
      };
    }

    return {
      ...state,
      selectedEntityIds: state.selectedEntityIds.filter((selectedId) => selectedId !== id),
    };
  };
}

export { emsRemoveSelectedEntityId };
