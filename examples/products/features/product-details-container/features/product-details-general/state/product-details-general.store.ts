import { Inject, Injectable } from '@angular/core';

import { combineLatest, filter, map, switchMap, tap, withLatestFrom } from 'rxjs';

import { ComponentStore, INITIAL_STATE_TOKEN, OnStoreInit } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';

import { getShiftedDate } from '@common/get-shifted-date.util';
import { PageViewMode } from '@common/page-view-mode.model';
import { PermissionsService, Permissions } from '@common/permissions';

import { CategoryDataProvider } from '@modules/categories';
import { CategoryType } from '@modules/categories/models';
import { CATEGORY_DATA_PROVIDER_TOKEN } from '@modules/categories/providers';

import { transformCategoriesToSelectOptions } from '../data-transformers';
import { ProductDetailsFormService } from '../services';

import { ProductDetailsGeneralState } from './product-details-general.state';

@Injectable()
export class ProductDetailsGeneralStore
  extends ComponentStore<ProductDetailsGeneralState>
  implements OnStoreInit
{
  constructor(
    @Inject(INITIAL_STATE_TOKEN) initialState: ProductDetailsGeneralState,
    @Inject(CATEGORY_DATA_PROVIDER_TOKEN)
    private readonly categoryDataProvider: CategoryDataProvider,
    private readonly formService: ProductDetailsFormService,
    private readonly permissionsService: PermissionsService
  ) {
    super(initialState);
  }

  ngrxOnStoreInit(): void {
    this.updateFormEnabledEffect(
      this.mode$.pipe(
        map((mode) => ({
          mode,
        }))
      )
    );

    this.getCategoriesListEffect(
      combineLatest([this.mode$, this.productData$]).pipe(
        map(([pageViewMode, productData]) => ({ pageViewMode, productData }))
      )
    );
  }

  /** Selectors */
  private readonly productData$ = this.select((state) => state.productData);
  private readonly categories$ = this.select((state) => state.categories);
  readonly mode$ = this.select((state) => state.mode);

  /** Composite Selectors */
  readonly createdDate$ = this.select(this.productData$, (product) => product?.createdDate);
  readonly modifiedDate$ = this.select(this.productData$, (product) => product?.modifiedDate);
  readonly modifiedBy$ = this.select(this.productData$, (product) => product?.modifiedBy);
  readonly categoriesForSelect$ = this.select(this.categories$, (categories) =>
    transformCategoriesToSelectOptions(categories)
  );
  readonly isViewMode$ = this.select(this.mode$, (mode) => mode === PageViewMode.View);
  readonly showHistory$ = this.select(this.mode$, (mode) => mode !== PageViewMode.Create);

  /** Updaters */
  private readonly setCategories = this.updater<ProductDetailsGeneralState['categories']>(
    (state, categories) => ({
      ...state,
      categories,
    })
  );
  readonly setProductData = this.updater<ProductDetailsGeneralState['productData']>(
    (state, productData) => ({
      ...state,
      productData,
    })
  );
  readonly setMode = this.updater<ProductDetailsGeneralState['mode']>((state, mode) => ({
    ...state,
    mode,
  }));

  /** Effects */
  // TODO: extract a category select control and move the categories list request into it
  private readonly getCategoriesListEffect = this.effect<{
    pageViewMode: PageViewMode;
    productData: ProductDetailsGeneralState['productData'];
  }>((origin$) =>
    origin$.pipe(
      tap(({ pageViewMode, productData }) => {
        if (!pageViewMode || !productData) {
          return;
        }

        if (pageViewMode === PageViewMode.Create) {
          return;
        }

        this.setCategories([
          {
            code: productData?.categoryCode || '',
            name: productData?.categoryName || '',
          },
        ]);
      }),
      filter(({ pageViewMode }) => pageViewMode === PageViewMode.Create),
      switchMap(() =>
        this.categoryDataProvider.getList({ type: CategoryType.Product }).pipe(
          tapResponse(
            (categories) => this.setCategories(categories),
            () => this.setCategories([])
          )
        )
      )
    )
  );

  private readonly updateFormEnabledEffect = this.effect<{
    mode: PageViewMode;
  }>((origin$) =>
    origin$.pipe(
      tap(({ mode }) => {
        const areControlsDisabled =
          mode === PageViewMode.View ||
          !this.permissionsService.hasPermission(
            Permissions.PRODUCT_CREATE,
            Permissions.PRODUCT_EDIT
          );

        if (areControlsDisabled) {
          this.formService.disableFormControls();
        } else {
          this.formService.enableFormControls();
        }

        if (mode === PageViewMode.Create) {
          this.formService.enableCategorySelection();
        } else {
          this.formService.disableCategorySelection();
        }
      })
    )
  );

  readonly updateTerminationDateFormControlEffect = this.effect<{ shiftInYears: number }>(
    (origin$) =>
      origin$.pipe(
        withLatestFrom(this.mode$, this.productData$),
        map(([{ shiftInYears }, pageViewMode, product]) => {
          let targetDate: Date;

          if (pageViewMode === PageViewMode.Create) {
            targetDate = this.formService.form?.controls.activationDate.value
              ? new Date(this.formService.form?.controls.activationDate.value)
              : new Date();
          } else {
            targetDate = product?.terminationDate ? new Date(product.terminationDate) : new Date();
          }

          return {
            shiftInYears,
            targetDate,
          };
        }),
        tap(({ shiftInYears, targetDate }) => {
          this.formService.form?.controls.terminationDate.patchValue(
            getShiftedDate(targetDate, shiftInYears, 'dayEnd').toISOString()
          );
        })
      )
  );
}
