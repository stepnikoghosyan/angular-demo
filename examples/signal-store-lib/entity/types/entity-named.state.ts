import { IEmsEntityState } from './entity.state';

type IEmsNamedEntityState<Entity, Collection extends string> = {
  [
    K in keyof IEmsEntityState<Entity> as `${Collection}${Capitalize<K>}`
  ]: IEmsEntityState<Entity>[K];
};

export type { IEmsNamedEntityState };
