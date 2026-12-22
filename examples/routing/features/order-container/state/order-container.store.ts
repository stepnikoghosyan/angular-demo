import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { filter, map, switchMap, tap, withLatestFrom } from 'rxjs';

import { ComponentStore, INITIAL_STATE_TOKEN, OnStoreInit } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { ErrorResponseHandlerService } from '@services/error-handler';

import { AppNavigableRoutes, AppRoutes, getFullRoute } from '@common/app-routes';
import { CallState } from '@common/call-state';
import { FeatureFlagsService } from '@common/feature-flags';
import { PermissionsService } from '@common/permissions';

import { ORDER_DATA_PROVIDER_TOKEN, OrderDataProvider } from '@modules/orders/data-access';
import { Order } from '@modules/orders/models';

import { OrderContainerQueryParams } from '../types';
import { getOrderContainerVisibleTabs, getVisibleTabAtIndex, getVisibleTabIndex } from '../utils';

import { OrderContainerState } from './order-container.state';

@Injectable()
export class OrderContainerStore
  extends ComponentStore<OrderContainerState>
  implements OnStoreInit
{
  private orderListPageQueryParams?: Params;
  private orderListHighlightedRowId?: Order['id'];

  constructor(
    @Inject(INITIAL_STATE_TOKEN) readonly initialState: OrderContainerState,
    @Inject(ORDER_DATA_PROVIDER_TOKEN) private readonly orderDataProvider: OrderDataProvider,
    private readonly errorResponseHandlerService: ErrorResponseHandlerService,
    private readonly featureFlagsService: FeatureFlagsService,
    private readonly permissionsService: PermissionsService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    super(initialState);
  }

  ngrxOnStoreInit(): void {
    const routerState = this.router.getCurrentNavigation()?.extras.state;
    if (routerState) {
      if (routerState['orderListQueryParams']) {
        this.orderListPageQueryParams = routerState['orderListQueryParams'];
      }

      if (routerState['highlightedRowId']) {
        this.orderListHighlightedRowId = routerState['highlightedRowId'];
      }
    }

    this.setOrderId(
      this.route.paramMap.pipe(
        map((paramMap) => paramMap.get(AppRoutes.OrderIdPathVariable.replace(':', '')))
      )
    );

    this.updateStateBasedOnQueryParamsEffect(
      this.route.queryParams.pipe(
        map((params) => ({
          tab: params['tab'],
        }))
      )
    );

    this.getOrderEffect(this.orderId$);
  }

  /** Selectors */
  private readonly callState$ = this.select((state) => state.callState);
  readonly orderId$ = this.select((state) => state.orderId);
  readonly order$ = this.select((state) => state.order);
  readonly activeTabIndex$ = this.select((state) => state.activeTabIndex);
  readonly visibleTabs$ = this.select(
    this.featureFlagsService.featureFlags$,
    this.permissionsService.currentUserPermissions$,
    () => getOrderContainerVisibleTabs(this.featureFlagsService, this.permissionsService)
  );

  /** Composite Selectors */
  readonly showLoader$ = this.select(this.callState$, (callState) =>
    [CallState.Loading, CallState.Processing].includes(callState)
  );

  /** Updaters */
  private readonly setActiveTabIndex = this.updater<OrderContainerState['activeTabIndex']>(
    (state, activeTabIndex) => ({
      ...state,
      activeTabIndex,
    })
  );
  private readonly setOrderId = this.updater<OrderContainerState['orderId']>((state, orderId) => ({
    ...state,
    orderId,
  }));
  private readonly setOrder = this.updater<OrderContainerState['order']>((state, order) => ({
    ...state,
    order,
  }));
  private readonly setCallState = this.updater<OrderContainerState['callState']>(
    (state, callState) => ({
      ...state,
      callState,
    })
  );

  /** Effects */
  private readonly getOrderEffect = this.effect<OrderContainerState['orderId']>((origin$) =>
    origin$.pipe(
      filter(Boolean),
      tap(() => this.setCallState(CallState.Loading)),
      switchMap((orderId) =>
        this.orderDataProvider.getById(orderId).pipe(
          tapResponse(
            (order) => {
              this.setOrder(order);
              this.setCallState(CallState.Loaded);
            },
            (error: HttpErrorResponse) => {
              this.setCallState(CallState.Error);
              this.errorResponseHandlerService.applyErrors({
                apiErrorResponse: error,
                httpStatusCodeToErrorMessageMapping: {
                  [HttpStatusCode.NotFound]: 'Order not found',
                },
              });
              this.handleInitError();
            }
          )
        )
      )
    )
  );

  readonly openOrderListPageEffect = this.effect<void>((origin$) =>
    origin$.pipe(
      tap(() => {
        this.router
          .navigate([getFullRoute(AppNavigableRoutes.Orders)], {
            queryParams: {
              ...this.orderListPageQueryParams,
            },
            state: {
              highlightedRowId: this.orderListHighlightedRowId,
            },
          })
          .then();
      })
    )
  );

  readonly openCustomerPageEffect = this.effect<void>((origin$) =>
    origin$.pipe(
      withLatestFrom(this.order$),
      filter(([, order]) => !!order),
      tap(([, order]) => {
        this.router
          .navigate([getFullRoute(AppNavigableRoutes.Customer, [order!.customerNumber])], {
            queryParams: { tab: 'Orders' },
          })
          .then();
      })
    )
  );

  readonly onTabChangeEffect = this.effect<number>((origin$) =>
    origin$.pipe(
      withLatestFrom(this.visibleTabs$),
      tap(([index, visibleTabs]) => {
        const tabName = getVisibleTabAtIndex(index, visibleTabs);
        if (tabName) {
          this.updateQueryParamsEffect({ tab: tabName });
        }
      })
    )
  );

  private readonly updateQueryParamsEffect = this.effect<Partial<OrderContainerQueryParams>>(
    (origin$) =>
      origin$.pipe(
        tap(({ tab }) => {
          this.router.navigate(['.'], {
            relativeTo: this.route,
            queryParams: { tab },
            queryParamsHandling: 'merge',
          });
        })
      )
  );

  private readonly updateStateBasedOnQueryParamsEffect = this.effect<OrderContainerQueryParams>(
    (origin$) =>
      origin$.pipe(
        withLatestFrom(this.visibleTabs$),
        tap(([{ tab }, visibleTabs]) => {
          if (!tab) {
            this.setActiveTabIndex(0);
            return;
          }

          const index = getVisibleTabIndex(tab, visibleTabs);
          this.setActiveTabIndex(index === -1 ? 0 : index);
        })
      )
  );

  /** Utils */
  private handleInitError(): void {
    this.router.navigate([getFullRoute(AppNavigableRoutes.Orders)]).then();
  }
}
