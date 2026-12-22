import { computed, Signal } from '@angular/core';

import {
  EmptyFeatureResult,
  signalStoreFeature,
  SignalStoreFeature,
  withComputed,
  withState,
} from '@ngrx/signals';
import { SelectEntityId } from '@ngrx/signals/entities';

import { IEmsEntityState, IEmsNamedEntityState } from './types';
import { getEntityStateKeys } from './utils';

export function emsWithEntity<Entity>(): SignalStoreFeature<
  EmptyFeatureResult,
  {
    state: IEmsEntityState<Entity>;
    computed: Record<string, never>;
    methods: Record<string, never>;
    props: object;
  }
>;

export function emsWithEntity<Entity, Collection extends string>(config: {
  entity: Entity;
  collection: Collection;
}): SignalStoreFeature<
  EmptyFeatureResult,
  {
    state: IEmsNamedEntityState<Entity, Collection>;
    computed: Record<string, never>;
    methods: Record<string, never>;
    props: object;
  }
>;

export function emsWithEntity<Entity>(config: { entity: Entity }): SignalStoreFeature<
  EmptyFeatureResult,
  {
    state: IEmsEntityState<Entity>;
    computed: Record<string, never>;
    methods: Record<string, never>;
    props: object;
  }
>;

export function emsWithEntity<Entity>(config: {
  entity: Entity;
  selectId: SelectEntityId<NoInfer<Entity>>;
}): SignalStoreFeature<
  EmptyFeatureResult,
  {
    state: IEmsEntityState<Entity>;
    computed: Record<string, never>;
    methods: Record<string, never>;
    props: object;
  }
>;

export function emsWithEntity<Entity>(config?: {
  entity: Entity;
  collection?: string;
  selectId?: SelectEntityId<NoInfer<Entity>>;
}): SignalStoreFeature {
  // id, collectionId, number, collectionNumber
  const { idKey, entityKey } = getEntityStateKeys(config);

  return signalStoreFeature(
    withState({
      [entityKey]: null,
    }),
    withComputed((store: Record<string, Signal<unknown>>) => ({
      [idKey]: computed(() => {
        const entity = store[entityKey]() as any | null;

        const _id = config?.selectId ? config.selectId(entity) : idKey;

        return entity ? entity[_id] : null;
      }),
    }))
  );
}
