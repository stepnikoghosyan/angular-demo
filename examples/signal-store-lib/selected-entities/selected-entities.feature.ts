import { computed } from '@angular/core';

import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { EntityId, EntityState } from '@ngrx/signals/entities';

import { IEmsSelectedEntitiesState } from './selected-entities-state.model';
import {
  emsAddSelectedEntityId,
  emsRemoveAllSelectedEntityIds,
  emsRemoveSelectedEntityId,
  emsSetSelectedEntityIds,
} from './updaters';

function emsWithSelectedEntities<Entity>() {
  return signalStoreFeature(
    // Initial State
    { state: type<EntityState<Entity>>() },
    withState<IEmsSelectedEntitiesState>({ selectedEntityIds: [] }),

    // Computed Signals
    withComputed(({ entityMap, selectedEntityIds }) => ({
      selectedEntities: computed(() => {
        const selectedIds = selectedEntityIds();
        return selectedIds && selectedIds.length ? selectedIds.map((id) => entityMap()[id]) : [];
      }),
      hasSelectedEntities: computed(() => selectedEntityIds().length > 0),
    })),

    // Methods
    withMethods((store) => ({
      setSelectedEntityIds: (ids: EntityId[]) => patchState(store, emsSetSelectedEntityIds(ids)),
      addSelectedEntityId: (id: EntityId) => patchState(store, emsAddSelectedEntityId(id)),
      removeSelectedEntityId: (id: EntityId) => patchState(store, emsRemoveSelectedEntityId(id)),
      removeAllSelectedEntityIds: () => patchState(store, emsRemoveAllSelectedEntityIds()),
    }))
  );
}

export { emsWithSelectedEntities };
