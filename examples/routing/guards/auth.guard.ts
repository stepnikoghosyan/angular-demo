import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';

import { map, Observable } from 'rxjs';

import { Store } from '@ngrx/store';

import { AppNavigableRoutes, getFullRoute } from '@common/app-routes';

import { AppState } from '@app-state';

import { selectCurrentUserName } from '@modules/auth/state';

export const authGuard: CanActivateFn = (
  _route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): Observable<boolean> => {
  const store = inject(Store<AppState>);
  const router = inject(Router);

  return store.select(selectCurrentUserName).pipe(
    map((currentUserData) => !!currentUserData),
    map((isAuthenticated) => {
      if (isAuthenticated) {
        return true;
      }

      router.navigate([getFullRoute(AppNavigableRoutes.Login)], {
        queryParams: { redirectURL: state.url },
      });
      return false;
    })
  );
};
