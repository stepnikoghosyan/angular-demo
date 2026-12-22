import { IEmsSelectedEntitiesState } from '../selected-entities-state.model';

/**
 * Removes all selected entities from the list
 */
function emsRemoveAllSelectedEntityIds(): IEmsSelectedEntitiesState {
  return {
    selectedEntityIds: [],
  };
}

export { emsRemoveAllSelectedEntityIds };
