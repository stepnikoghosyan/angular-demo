import { IEmsEntityState, TEmsEntityChanges } from '../types';

function updateEntityMutably(state: IEmsEntityState<any>, changes: TEmsEntityChanges<any>): void {
  const entity = state.entity;

  const changesRecord = typeof changes === 'function' ? changes(entity) : changes;
  state.entity = { ...entity, ...changesRecord };
}

export { updateEntityMutably };
