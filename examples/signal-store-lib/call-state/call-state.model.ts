enum EmsCallState {
  Init = 'Init',
  Loading = 'Loading',
  Loaded = 'Loaded',
  Processing = 'Processing',
  Processed = 'Processed',
  Error = 'Error',
}

interface IEmsCallStateStoreState {
  callState: EmsCallState;
}

export { EmsCallState };
export type { IEmsCallStateStoreState };
