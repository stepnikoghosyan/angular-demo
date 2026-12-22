import { PartialStateUpdater } from '@ngrx/signals';
import { EntityId } from '@ngrx/signals/entities';

import { IEmsEntityState, IEmsNamedEntityState, TEmsEntityChanges } from '../types';
import {
  cloneEntityState,
  getEntityStateKeys,
  getEntityUpdaterResult,
  updateEntityMutably,
} from '../utils';

export function emsUpdateEntity<
  Collection extends string,
  State extends IEmsNamedEntityState<any, Collection>,
  Entity = State extends IEmsNamedEntityState<infer E, Collection> ? E : never,
>(
  update: { changes: TEmsEntityChanges<NoInfer<Entity>> },
  config: { collection: Collection }
): PartialStateUpdater<State>;

export function emsUpdateEntity<
  Collection extends string,
  State extends IEmsNamedEntityState<any, Collection>,
  Entity = State extends IEmsNamedEntityState<infer E extends { id: EntityId }, Collection>
    ? E
    : never,
>(
  update: { changes: TEmsEntityChanges<NoInfer<Entity>> },
  config: { collection: Collection }
): PartialStateUpdater<State>;

export function emsUpdateEntity<Entity>(update: {
  changes: TEmsEntityChanges<NoInfer<Entity>>;
}): PartialStateUpdater<IEmsEntityState<Entity>>;

export function emsUpdateEntity<Entity extends { id: EntityId }>(update: {
  changes: TEmsEntityChanges<NoInfer<Entity>>;
}): PartialStateUpdater<IEmsEntityState<Entity>>;

export function emsUpdateEntity(
  update: { changes: TEmsEntityChanges<any> },
  config?: { collection?: string }
): PartialStateUpdater<IEmsEntityState<any> | IEmsNamedEntityState<any, string>> {
  const stateKeys = getEntityStateKeys(config);

  return (state) => {
    const clonedState = cloneEntityState(state, stateKeys);

    updateEntityMutably(clonedState, update.changes);

    return getEntityUpdaterResult(clonedState, stateKeys);
  };
}
