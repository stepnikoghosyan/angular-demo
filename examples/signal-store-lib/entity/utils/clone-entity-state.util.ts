import type { IEmsEntityState } from '../types';

function cloneEntityState(
  state: Record<string, any>,
  stateKeys: { entityKey: string; idKey: string }
): IEmsEntityState<any> {
  return {
    entity: { ...state[stateKeys.entityKey] },
  };
}

export { cloneEntityState };
