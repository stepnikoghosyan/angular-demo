import type { IEmsSelectedEntitiesState } from './selected-entities-state.model';
import { emsWithSelectedEntities } from './selected-entities.feature';
import {
  emsRemoveAllSelectedEntityIds,
  emsAddSelectedEntityId,
  emsSetSelectedEntityIds,
  emsRemoveSelectedEntityId,
} from './updaters';

export {
  emsRemoveAllSelectedEntityIds,
  emsAddSelectedEntityId,
  emsSetSelectedEntityIds,
  emsRemoveSelectedEntityId,
  emsWithSelectedEntities,
};
export type { IEmsSelectedEntitiesState };
