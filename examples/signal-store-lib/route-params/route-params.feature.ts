import { computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params } from '@angular/router';

import { signalStoreFeature, withComputed } from '@ngrx/signals';

function routeParamsSignal(): Signal<Params> {
  const params$ = inject(ActivatedRoute).params;

  return toSignal(params$, {
    initialValue: {} as Record<string, string | undefined>,
  });
}

type TEmsRouteParamsConfig = Record<string, (param: string | undefined) => unknown>;

type TEmsRouteParamsComputed<Config extends TEmsRouteParamsConfig> = {
  [key in keyof Config as `${key & string}RouteParam`]: Config[key] extends infer TransformFn
    ? TransformFn extends (...args: any[]) => any
      ? Signal<ReturnType<TransformFn>>
      : never
    : never;
};

function emsWithRouteParams<Config extends TEmsRouteParamsConfig>(config: Config) {
  return signalStoreFeature(
    withComputed(() => {
      const routeParams = routeParamsSignal();

      return Object.keys(config).reduce(
        (acc, key) => ({
          ...acc,
          [`${key}RouteParam`]: computed(() => {
            const value = routeParams()[key];
            return config[key](value);
          }),
        }),
        {} as TEmsRouteParamsComputed<Config>
      );
    })
  );
}

export { emsWithRouteParams };
