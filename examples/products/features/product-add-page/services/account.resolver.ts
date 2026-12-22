import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';

import { catchError, finalize, Observable, throwError } from 'rxjs';

import { AppProgressBarService } from '@controls/progress-bar';
import { ToastService } from '@controls/toast/toast.service';

import { AppNavigableRoutes, getFullRoute } from '@common/app-routes';

import { AccountDataProvider, ACCOUNT_DATA_PROVIDER_TOKEN } from '@modules/account/data-access';
import type { Account } from '@modules/account/models';

export const AccountResolver: ResolveFn<Account> = (
  route: ActivatedRouteSnapshot
): Observable<Account> => {
  const accountDataProvider = inject<AccountDataProvider>(ACCOUNT_DATA_PROVIDER_TOKEN);
  const progressBarService = inject(AppProgressBarService);
  const toastService = inject(ToastService);
  const router = inject(Router);

  const accountNumber = route.params['accountNumber'];

  progressBarService.toggleSpinner(true);

  return accountDataProvider.getByNumber(accountNumber).pipe(
    catchError((error) => {
      toastService.error('Account Not Found', 'Error');
      router.navigate([getFullRoute(AppNavigableRoutes.Accounts)]);

      return throwError(() => error);
    }),
    finalize(() => progressBarService.toggleSpinner(false))
  );
};
