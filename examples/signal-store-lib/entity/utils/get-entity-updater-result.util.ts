import { IEmsEntityState } from '../types';

function getEntityUpdaterResult(
  state: IEmsEntityState<any>,
  stateKeys: { idKey: string; entityKey: string }
): Record<string, any> {
  return {
    [stateKeys.entityKey]: state.entity,
  };
}

export { getEntityUpdaterResult };
