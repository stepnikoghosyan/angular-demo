import { Inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { skip, tap, withLatestFrom } from 'rxjs';

import { ComponentStore, INITIAL_STATE_TOKEN, OnStoreInit } from '@ngrx/component-store';

import { AppNavigableRoutes, getFullRoute } from '@common/app-routes';
import { CallState } from '@common/call-state';

import { Order, OrderStatusFilterType } from '@modules/orders/models';

import { OrderListQueryParams } from '../types';

import { OrderListContainerState } from './order-list-container.state';

@Injectable()
export class OrderListContainerStore
  extends ComponentStore<OrderListContainerState>
  implements OnStoreInit
{
  constructor(
    @Inject(INITIAL_STATE_TOKEN) readonly initialState: OrderListContainerState,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    super(initialState);
  }

  ngrxOnStoreInit(): void {
    const routerState = this.router.getCurrentNavigation()?.extras.state;
    if (routerState && routerState['highlightedRowId']) {
      this.setHighlightedRowId(routerState['highlightedRowId']);
    }

    this.readInitialFiltersStateFromRouteEffect();
    this.updateQueryParamsEffect(this.filters$);
  }

  /** Selectors */
  readonly filters$ = this.select((state) => state.filters);
  readonly pageSize$ = this.select((state) => state.pageSize);
  readonly highlightedRowId$ = this.select((state) => state.highlightedRowId);

  /** Updaters */
  readonly updateFilters = this.updater<Partial<OrderListContainerState['filters']>>(
    (state, filters) => ({
      ...state,
      filters: {
        ...state.filters,
        ...filters,
      },
      offset: 0,
    })
  );
  private readonly setOffset = this.updater<OrderListContainerState['offset']>((state, offset) => ({
    ...state,
    offset,
  }));
  readonly setHighlightedRowId = this.updater<OrderListContainerState['highlightedRowId']>(
    (state, highlightedRowId) => ({ ...state, highlightedRowId })
  );
  private readonly setCallState = this.updater<OrderListContainerState['callState']>(
    (state, callState) => ({ ...state, callState })
  );

  /** Effects */
  private readonly readInitialFiltersStateFromRouteEffect = this.effect<void>((origin$) =>
    origin$.pipe(
      withLatestFrom(this.pageSize$),
      tap(([, pageSize]) => {
        const queryParams = this.route.snapshot.queryParams as OrderListQueryParams;
        const createdWithin = Number(queryParams.createdWithin);

        this.updateFilters({
          search: queryParams.search || '',
          ...(queryParams.status && OrderStatusFilterType[queryParams.status]
            ? { status: queryParams.status }
            : null),
          ...(createdWithin > 0 ? { createdWithinDays: createdWithin } : null),
        });

        if (queryParams.page) {
          this.setOffset((queryParams.page - 1) * pageSize);
        }
      })
    )
  );

  private readonly updateQueryParamsEffect = this.effect<OrderListContainerState['filters']>(
    (origin$) =>
      origin$.pipe(
        skip(1),
        tap((filters) => {
          this.router.navigate(['.'], {
            relativeTo: this.route,
            queryParams: {
              ...(filters.search ? { search: filters.search } : null),
              ...(filters.status !== OrderStatusFilterType.All ? { status: filters.status } : null),
              ...(filters.createdWithinDays !== null
                ? { createdWithin: filters.createdWithinDays }
                : null),
              page: 1,
            } as OrderListQueryParams,
          });
        })
      )
  );

  readonly updateOffsetEffect = this.effect<number>((origin$) =>
    origin$.pipe(
      withLatestFrom(this.pageSize$),
      tap(([offset, pageSize]) => {
        const page = offset === 0 ? 1 : Math.ceil(offset / pageSize) + 1;

        this.router
          .navigate(['.'], {
            relativeTo: this.route,
            queryParams: {
              page,
            } as OrderListQueryParams,
            queryParamsHandling: 'merge',
          })
          .then(() => this.setOffset((page - 1) * pageSize));
      })
    )
  );

  readonly openOrderEffect = this.effect<{ id: Order['id'] }>((origin$) =>
    origin$.pipe(
      tap(({ id }) => {
        this.setCallState(CallState.Processing);
        this.router
          .navigate([getFullRoute(AppNavigableRoutes.OrderDetails, [id])], {
            state: {
              orderListQueryParams: this.route.snapshot.queryParams,
              highlightedRowId: id,
            },
          })
          .then();
      })
    )
  );
}
