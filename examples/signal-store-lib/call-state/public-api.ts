import { type IEmsCallStateStoreState, emsWithCallState } from './call-state.feature';
import { EmsCallState } from './call-state.model';
import {
  emsSetCallStateProcessed,
  emsSetCallStateError,
  emsSetCallStateInit,
  emsSetCallStateLoaded,
  emsSetCallStateLoading,
  emsSetCallStateProcessing,
} from './call-state.updaters';

export {
  emsSetCallStateProcessed,
  emsSetCallStateError,
  emsSetCallStateInit,
  emsSetCallStateLoaded,
  emsSetCallStateLoading,
  emsSetCallStateProcessing,
  emsWithCallState,
  EmsCallState,
};
export type { IEmsCallStateStoreState };
