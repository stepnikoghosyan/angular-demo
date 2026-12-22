import { computed } from '@angular/core';

import {
  patchState,
  signalStoreFeature,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';

import { EmsCallState, IEmsCallStateStoreState } from './call-state.model';
import {
  emsSetCallStateError,
  emsSetCallStateInit,
  emsSetCallStateLoaded,
  emsSetCallStateLoading,
  emsSetCallStateProcessed,
  emsSetCallStateProcessing,
} from './call-state.updaters';

function emsWithCallState(initialState?: IEmsCallStateStoreState) {
  return signalStoreFeature(
    withState<IEmsCallStateStoreState>(initialState || { callState: EmsCallState.Init }),
    withComputed(({ callState }) => ({
      isLoading: computed(() =>
        [EmsCallState.Loading, EmsCallState.Processing].includes(callState())
      ),
      isError: computed(() => callState() === EmsCallState.Error),
    })),

    // Updaters
    withMethods((store) => ({
      emsSetCallStateInit: () => patchState(store, emsSetCallStateInit()),
      emsSetCallStateLoading: () => patchState(store, emsSetCallStateLoading()),
      emsSetCallStateLoaded: () => patchState(store, emsSetCallStateLoaded()),
      emsSetCallStateProcessing: () => patchState(store, emsSetCallStateProcessing()),
      emsSetCallStateProcessed: () => patchState(store, emsSetCallStateProcessed()),
      emsSetCallStateError: () => patchState(store, emsSetCallStateError()),
    }))
  );
}

export { emsWithCallState };
export type { IEmsCallStateStoreState };
