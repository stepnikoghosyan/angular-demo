import { PartialStateUpdater } from '@ngrx/signals';
import { EntityId } from '@ngrx/signals/entities';

import { IEmsEntityState, IEmsNamedEntityState } from '../types';
import {
  cloneEntityState,
  getEntityStateKeys,
  getEntityUpdaterResult,
  setEntityMutably,
} from '../utils';

export function emsSetEntity<Entity extends { id: EntityId }>(
  entity: Entity
): PartialStateUpdater<IEmsEntityState<Entity>>;

export function emsSetEntity<Entity extends { id: EntityId }, Collection extends string>(
  entity: Entity,
  config: { collection: Collection }
): PartialStateUpdater<IEmsNamedEntityState<Entity, Collection>>;

export function emsSetEntity<Entity, Collection extends string>(
  entity: Entity,
  config: { collection: Collection }
): PartialStateUpdater<IEmsNamedEntityState<Entity, Collection>>;

export function emsSetEntity<Entity>(entity: Entity): PartialStateUpdater<IEmsEntityState<Entity>>;

export function emsSetEntity<Entity = any>(
  entity: Entity,
  config?: { collection: string }
): PartialStateUpdater<IEmsEntityState<Entity> | IEmsNamedEntityState<Entity, string>> {
  const stateKeys = getEntityStateKeys(config);

  return (state) => {
    const clonedState = cloneEntityState(state, stateKeys);

    setEntityMutably(clonedState, entity);

    return getEntityUpdaterResult(clonedState, stateKeys);
  };
}
