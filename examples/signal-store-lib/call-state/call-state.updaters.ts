import { EmsCallState, IEmsCallStateStoreState } from './call-state.model';

function emsSetCallStateInit(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Init };
}

function emsSetCallStateLoading(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Loading };
}

function emsSetCallStateLoaded(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Loaded };
}

function emsSetCallStateProcessing(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Processing };
}

function emsSetCallStateProcessed(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Processed };
}

function emsSetCallStateError(): IEmsCallStateStoreState {
  return { callState: EmsCallState.Error };
}

export {
  emsSetCallStateInit,
  emsSetCallStateLoading,
  emsSetCallStateLoaded,
  emsSetCallStateProcessing,
  emsSetCallStateProcessed,
  emsSetCallStateError,
};
