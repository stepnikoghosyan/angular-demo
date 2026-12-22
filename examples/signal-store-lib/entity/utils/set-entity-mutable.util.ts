import { IEmsEntityState } from '../types';

function setEntityMutably(state: IEmsEntityState<any>, entity: any): void {
  state.entity = entity;
}

export { setEntityMutably };
