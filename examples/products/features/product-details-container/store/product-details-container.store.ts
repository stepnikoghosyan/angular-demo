import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';

import {
  combineLatest,
  EMPTY,
  filter,
  first,
  map,
  Observable,
  switchMap,
  take,
  tap,
  withLatestFrom,
} from 'rxjs';

import { ComponentStore, INITIAL_STATE_TOKEN } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { ErrorResponseHandlerService } from '@services/error-handler';

import { SaveButtonAction } from '@controls/buttons/save-button';
import { AppDialogRef, AppDialogService, ConfirmationEventType } from '@controls/dialog';
import { EntityHeaderDataStore } from '@controls/entity-header-data';
import { AppHeaderTag } from '@controls/header-tags';
import { PageResult } from '@controls/page-container';
import { ToastService } from '@controls/toast/toast.service';

import { AppNavigableRoutes, getFullRoute } from '@common/app-routes';
import { CallState } from '@common/call-state';
import { FeatureFlags, FeatureFlagsService } from '@common/feature-flags';
import { PageViewMode } from '@common/page-view-mode.model';
import { Permissions, PermissionsService } from '@common/permissions';
import { TrackChangesService } from '@common/track-changes.service';

import { AccessModeFormState } from '@modules/access-mode';
import { ERP_TAG, isErpSource } from '@modules/erp';
import { PaymentStatusFormState } from '@modules/payment-status';

import { ProductDataProvider } from '../../../data-access';
import { Product } from '../../../models';
import { PRODUCT_DATA_PROVIDER_TOKEN } from '../../../providers';
import { getProductMenuItems, PRODUCT_DETAILS_TRACK_CHANGES_ID } from '../constants';
import {
  transformFormValueToProductAddDto,
  transformFormValueToProductUpdateDto,
  transformStateDataToChangeTrackingInput,
} from '../data-transformers';
import { ProductDetailsAdditionalFormState } from '../features/product-details-additional';
import { ProductDetailsFormState } from '../features/product-details-general';
import {
  ProductDetailsResultData,
  ProductDetailsResultType,
  ProductMenuActionTypes,
} from '../models';
import { PRODUCT_DETAILS_DATA, ProductDetailsData } from '../providers';

import { ProductDetailsContainerState } from './product-details-container.state';

@Injectable()
export class ProductDetailsContainerStore extends ComponentStore<ProductDetailsContainerState> {
  private readonly isDialogContext: boolean;

  constructor(
    @Inject(INITIAL_STATE_TOKEN) readonly initialState: ProductDetailsContainerState,
    @Inject(PRODUCT_DATA_PROVIDER_TOKEN)
    private readonly dataProvider: ProductDataProvider,
    @Inject(PRODUCT_DETAILS_DATA)
    private readonly productDetailsData: ProductDetailsData,
    private readonly trackChangesService: TrackChangesService,
    private readonly errorResponseHandlerService: ErrorResponseHandlerService,
    private readonly toastService: ToastService,
    private readonly dialogService: AppDialogService,
    private readonly entityHeaderDataStore: EntityHeaderDataStore<ProductDetailsResultData>,
    readonly permissionsService: PermissionsService,
    readonly featureFlagsService: FeatureFlagsService
  ) {
    super(initialState);

    this.isDialogContext = !!inject(AppDialogRef, { optional: true });

    this.entityHeaderDataStore.setEntityDisplayName('Product');
    this.entityHeaderDataStore.setParentDisplayName('Account');
    this.entityHeaderDataStore.setShowSaveButtonsPermissionsMap({
      [PageViewMode.Create]: [Permissions.PRODUCT_CREATE],
      [PageViewMode.Update]: [Permissions.PRODUCT_EDIT],
    });

    this.entityHeaderDataStore.setEntityId(
      this.select(this.productNumber$, this.productId$, (number, id) => number || id)
    );
    this.entityHeaderDataStore.setEntityName(this.categoryName$);
    this.entityHeaderDataStore.setParentId(this.accountNumber$);
    this.entityHeaderDataStore.setMode(this.mode$);

    this.entityHeaderDataStore.setTagsList(this.tagsList$);
    this.entityHeaderDataStore.setTagsLoading(this.tagsLoading$);

    this.setMode(this.productDetailsData.mode);

    this.getProduct(this.productId$);

    this.initBasedOnViewModeEffect({ mode: this.productDetailsData.mode });

    this.updateHeaderMenuItemsEffect(this.mode$.pipe(map((mode) => ({ mode }))));
    this.entityHeaderDataStore.updateSaveBtnDisabledStateEffect(this.disableSaveBtn$);

    this.handleMenuItemAction(
      this.entityHeaderDataStore.menuItemSelected$.pipe(map((menuItemType) => ({ menuItemType })))
    );

    this.saveProductEffect(
      this.entityHeaderDataStore.saveBtnClicked$.pipe(map((saveActionType) => ({ saveActionType })))
    );
  }

  private initViewMode(): void {
    this.setProductId(this.productDetailsData.productId$);
  }

  private initCreateMode(): void {
    this.setAccountNumber(this.productDetailsData.accountNumber$ || EMPTY);

    this.initTrackChanges({ waitForInitialValue: false });
    this.initSaveBeforeLeave();
  }

  private initEditMode(): void {
    // productId$ is absent when Create switches to Update after "Save"
    if (this.productDetailsData.productId$) {
      this.setProductId(this.productDetailsData.productId$);
    }

    this.initTrackChanges({ waitForInitialValue: true });
    this.initSaveBeforeLeave();
  }

  private initTrackChanges({ waitForInitialValue }: { waitForInitialValue: boolean }): void {
    this.trackChangesService.stopTrackingChanges(PRODUCT_DETAILS_TRACK_CHANGES_ID);

    this.setHasUnsavedChanges(
      this.trackChangesService.startTrackingChanges(
        PRODUCT_DETAILS_TRACK_CHANGES_ID,
        combineLatest([
          this.generalTabFormState$.pipe(
            filter(Boolean),
            map((formState) => formState.value)
          ),
          this.additionalTabFormState$.pipe(
            filter(Boolean),
            map((formState) => formState.value)
          ),
          this.accessModeTabFormState$.pipe(
            filter(Boolean),
            map((formState) => formState.value)
          ),
          this.paymentStatusTabFormState$.pipe(
            filter(Boolean),
            map((formState) => formState?.value || null)
          ),
          this.subaccounts$,
        ]).pipe(map((data) => transformStateDataToChangeTrackingInput(...data))),
        {
          waitForInitialValue,
        }
      )!
    );
  }

  private initSaveBeforeLeave(): void {
    this.saveProductEffect(
      this.trackChangesService.saveBeforeLeave$(PRODUCT_DETAILS_TRACK_CHANGES_ID).pipe(
        withLatestFrom(this.generalTabFormState$),
        filter(([, generalTabFormState]) => !!generalTabFormState?.valid),
        map(() => ({
          saveActionType: SaveButtonAction.SaveAndClose,
        }))
      )
    );
  }

  /** Selectors */
  readonly accountNumber$ = this.select((state) => state.accountNumber);
  readonly product$ = this.select<ProductDetailsContainerState['product']>(
    (state) => state.product
  );
  readonly productId$ = this.select<ProductDetailsContainerState['productId']>(
    (state) => state.productId,
    {
      debounce: true,
    }
  );
  readonly mode$ = this.select<ProductDetailsContainerState['mode']>((state) => state.mode);
  private readonly productSource$ = this.select<ProductDetailsContainerState['source']>(
    (state) => state.source
  );
  private readonly generalTabFormState$ = this.select<
    ProductDetailsContainerState['generalTabFormState']
  >((state) => state.generalTabFormState);
  private readonly additionalTabFormState$ = this.select<
    ProductDetailsContainerState['additionalTabFormState']
  >((state) => state.additionalTabFormState);
  private readonly accessModeTabFormState$ = this.select<
    ProductDetailsContainerState['accessModeTabFormState']
  >((state) => state.accessModeTabFormState);
  private readonly paymentStatusTabFormState$ = this.select<
    ProductDetailsContainerState['paymentStatusTabFormState']
  >((state) => state.paymentStatusTabFormState);
  private readonly subaccounts$ = this.select((state) => state.subaccounts);
  private readonly callState$ = this.select<CallState>((state) => state.callState);
  private readonly hasUnsavedChanges$ = this.select<
    ProductDetailsContainerState['hasUnsavedChanges']
  >((state) => state.hasUnsavedChanges);

  /** Composite selectors */
  readonly productNumber$ = this.select(this.product$, (product) => product?.number || '');
  readonly categoryName$ = this.select(this.product$, (product) => product?.categoryName || '');
  readonly categoryCode$ = this.select(this.product$, (product) => product?.categoryCode || '');
  readonly showLoader$ = this.select<[Observable<CallState>], boolean>(
    this.callState$,
    (callState) => [CallState.Loading, CallState.Processing].includes(callState)
  );
  readonly isViewMode$ = this.select(
    this.mode$,
    this.permissionsService.currentUserPermissions$,
    (mode) =>
      mode === PageViewMode.View || !this.permissionsService.hasPermission(Permissions.PRODUCT_EDIT)
  );
  readonly showDetailsTabError$ = this.select(
    this.generalTabFormState$,
    this.showLoader$,
    this.isViewMode$,
    (generalTabFormState, showLoader, isViewMode) => {
      if (isViewMode || showLoader || !generalTabFormState) {
        return false;
      }

      return !generalTabFormState.valid;
    }
  );
  readonly showAdditionalTabError$ = this.select(
    this.additionalTabFormState$,
    this.showLoader$,
    this.isViewMode$,
    (additionalTabFormState, showLoader, isViewMode) => {
      if (isViewMode || showLoader || !additionalTabFormState) {
        return false;
      }

      return !additionalTabFormState.valid;
    }
  );
  readonly showAccessModeTabError$ = this.select(
    this.accessModeTabFormState$,
    this.showLoader$,
    this.isViewMode$,
    (accessModeTabFormState, showLoader, isViewMode) => {
      if (isViewMode || showLoader || !accessModeTabFormState) {
        return false;
      }

      return !accessModeTabFormState.valid;
    }
  );
  readonly showPaymentStatusTabError$ = this.select(
    this.paymentStatusTabFormState$,
    this.showLoader$,
    this.isViewMode$,
    (paymentStatusTabFormState, showLoader, isViewMode) => {
      if (isViewMode || showLoader || !paymentStatusTabFormState) {
        return false;
      }

      return !paymentStatusTabFormState.valid;
    }
  );
  readonly showHistoryTab$ = this.select(this.mode$, (mode) => mode !== PageViewMode.Create);
  readonly currentNumberUsers$ = this.select(
    this.product$,
    (product) => product?.currentNumberUsers
  );
  readonly subaccountsCountOnTab$ = this.select(
    this.subaccounts$,
    (subaccounts) => subaccounts.length
  );
  readonly disablePaymentStatusTab$ = this.select(
    this.mode$,
    (mode) => mode === PageViewMode.Create
  );
  readonly disableAllowToAssignUsersInput$ = this.select(
    this.mode$,
    (mode) => mode !== PageViewMode.Create
  );

  readonly disableSaveBtn$ = this.select(
    this.showLoader$,
    this.hasUnsavedChanges$,
    this.generalTabFormState$,
    this.accessModeTabFormState$,
    this.paymentStatusTabFormState$,
    this.additionalTabFormState$,
    (
      showLoader,
      hasUnsavedChanges,
      generalTabFormState,
      accessModeTabFormState,
      paymentStatusTabFormState,
      additionalTabFormState
    ) => {
      const causedByGeneralTabForm = !generalTabFormState || !generalTabFormState.valid;
      const causedByAccessModeTabForm = !accessModeTabFormState || !accessModeTabFormState.valid;
      const causedByPaymentStatusTabForm =
        !paymentStatusTabFormState || !paymentStatusTabFormState.valid;
      const causedByAdditionalTabForm = !additionalTabFormState || !additionalTabFormState.valid;

      return (
        causedByGeneralTabForm ||
        causedByAccessModeTabForm ||
        causedByPaymentStatusTabForm ||
        causedByAdditionalTabForm ||
        !hasUnsavedChanges ||
        showLoader
      );
    }
  );
  readonly isErpProduct$ = this.select(this.productSource$, (source) => isErpSource(source), {
    debounce: true,
  });
  readonly showErpTab$ = this.select(
    this.isErpProduct$,
    this.mode$,
    (isErp, mode) => mode !== PageViewMode.Create && isErp
  );
  readonly tagsLoading$ = this.select(
    this.callState$.pipe(map((callState) => callState === CallState.Loading)),
    (tagLoading) => !!tagLoading
  );
  readonly tagsList$ = this.select(this.tagsLoading$, this.isErpProduct$, (tagsLoading, isErp) => {
    if (!this.featureFlagsService.isFlagEnabled(FeatureFlags.ErpDataSourceAndTabs)) {
      return null;
    }

    if (tagsLoading) {
      return null;
    }

    const tagsList: AppHeaderTag[] = [];

    if (isErp) {
      tagsList.push(ERP_TAG);
    }

    return tagsList;
  });

  /** Updaters */
  private readonly setAccountNumber = this.updater<ProductDetailsContainerState['accountNumber']>(
    (state, accountNumber) => ({
      ...state,
      accountNumber,
    })
  );
  private readonly setMode = this.updater<ProductDetailsContainerState['mode']>((state, mode) => ({
    ...state,
    mode,
  }));
  private readonly setProductId = this.updater<ProductDetailsContainerState['productId']>(
    (state, productId) => ({
      ...state,
      productId,
    })
  );
  private readonly setProduct = this.updater<ProductDetailsContainerState['product']>(
    (state, product) => ({
      ...state,
      product,
    })
  );
  readonly setGeneralTabFormState = this.updater<
    ProductDetailsContainerState['generalTabFormState']
  >((state, formState) => ({
    ...state,
    generalTabFormState: {
      ...(state.generalTabFormState as ProductDetailsFormState),
      ...formState,
    },
  }));
  readonly setAdditionalTabFormState = this.updater<
    ProductDetailsContainerState['additionalTabFormState']
  >((state, formState) => ({
    ...state,
    additionalTabFormState: {
      ...(state.additionalTabFormState as ProductDetailsAdditionalFormState),
      ...formState,
    },
  }));
  readonly setAccessModeTabFormState = this.updater<
    ProductDetailsContainerState['accessModeTabFormState']
  >((state, formState) => ({
    ...state,
    accessModeTabFormState: {
      ...(state.accessModeTabFormState as AccessModeFormState),
      ...formState,
    },
  }));
  readonly setPaymentStatusTabFormState = this.updater<
    ProductDetailsContainerState['paymentStatusTabFormState']
  >((state, formState) => ({
    ...state,
    paymentStatusTabFormState: {
      ...(state.paymentStatusTabFormState as PaymentStatusFormState),
      ...formState,
    },
  }));
  readonly setSubaccounts = this.updater<ProductDetailsContainerState['subaccounts']>(
    (state, subaccounts) => ({ ...state, subaccounts })
  );
  readonly setCallState = this.updater<CallState>((state, callState) => ({
    ...state,
    callState,
  }));
  readonly setHasUnsavedChanges = this.updater<ProductDetailsContainerState['hasUnsavedChanges']>(
    (state, hasUnsavedChanges) => ({
      ...state,
      hasUnsavedChanges,
    })
  );
  readonly setSource = this.updater<ProductDetailsContainerState['source']>((state, source) => ({
    ...state,
    source,
  }));

  /** Effects */
  private readonly initBasedOnViewModeEffect = this.effect<{ mode: PageViewMode }>((origin$) =>
    origin$.pipe(
      tap(({ mode }) => {
        switch (mode) {
          case PageViewMode.View:
            this.initViewMode();
            break;
          case PageViewMode.Create:
            this.initCreateMode();
            break;
          case PageViewMode.Update:
            this.initEditMode();
            break;
        }
      })
    )
  );

  private readonly getProduct = this.effect<ProductDetailsContainerState['productId']>((origin$) =>
    origin$.pipe(
      filter(Boolean),
      tap(() => this.setCallState(CallState.Loading)),
      withLatestFrom(this.accountNumber$),
      switchMap(([productId, accountNumber]) =>
        this.dataProvider.getByProductId(productId!).pipe(
          tapResponse(
            (product) => {
              if (!!product) {
                this.setAccountNumber(product.accountNumber);
                this.setProduct(product);
                this.setSubaccounts(product?.subaccounts.items || []);
                this.setSource(product.source || null);

                // Access Mode tab may never be opened, so its form state is seeded from the entity
                this.setAccessModeTabFormState({
                  value: {
                    allowUsers: product.allowUsers,
                    maximumNumberOfUsers: product.maximumUsers || 0,
                  },
                  dirty: false,
                  valid: true,
                });

                combineLatest([
                  this.generalTabFormState$.pipe(
                    filter(Boolean),
                    first(),
                    map((state) => state.value)
                  ),
                  this.additionalTabFormState$.pipe(
                    filter(Boolean),
                    first(),
                    map((formState) => formState.value)
                  ),
                  this.accessModeTabFormState$.pipe(
                    filter(Boolean),
                    first(),
                    map((state) => state.value)
                  ),
                  this.paymentStatusTabFormState$.pipe(
                    filter(Boolean),
                    first(),
                    map((state) => state?.value || null)
                  ),
                ])
                  .pipe(take(1))
                  .subscribe(
                    ([
                      generalTabFormValue,
                      additionalTabFormValue,
                      accessModeFormValue,
                      paymentStatusFormValue,
                    ]) => {
                      this.trackChangesService.setInitialValue(
                        PRODUCT_DETAILS_TRACK_CHANGES_ID,
                        transformStateDataToChangeTrackingInput(
                          generalTabFormValue,
                          additionalTabFormValue,
                          accessModeFormValue,
                          paymentStatusFormValue,
                          product?.subaccounts.items
                        )
                      );
                    }
                  );

                this.setCallState(CallState.Loaded);
              } else {
                throw new Error('NOT FOUND');
              }
            },
            (err: HttpErrorResponse) => {
              this.setCallState(CallState.Error);
              this.handleInitError(err, accountNumber);
            }
          )
        )
      )
    )
  );

  private readonly addProductEffect = this.effect<{ saveActionType: SaveButtonAction }>((origin$) =>
    origin$.pipe(
      tap(() => this.setCallState(CallState.Processing)),
      withLatestFrom(
        this.generalTabFormState$,
        this.additionalTabFormState$,
        this.accessModeTabFormState$,
        this.accountNumber$,
        this.subaccounts$
      ),
      map(
        ([
          { saveActionType },
          generalTabFormState,
          additionalTabFormState,
          accessModeTabFormState,
          accountNumber,
          subaccounts,
        ]) => ({
          payload: transformFormValueToProductAddDto(
            accountNumber,
            generalTabFormState!.value,
            additionalTabFormState!.value,
            accessModeTabFormState!.value,
            subaccounts
          ),
          saveActionType,
        })
      ),
      switchMap(({ payload, saveActionType }) =>
        this.dataProvider.create(payload).pipe(
          tapResponse(
            ({ productId }) => {
              this.toastService.success('Product has been added', 'Success', false);

              this.trackChangesService.stopTrackingChanges(PRODUCT_DETAILS_TRACK_CHANGES_ID);

              switch (saveActionType) {
                case SaveButtonAction.Save:
                  this.entityHeaderDataStore.setCloseResultData({
                    dialogResult: {
                      type: ProductDetailsResultType.Created,
                      productId: productId,
                    },
                    pageResult: this.getRedirectToProductDetailsPageResult(productId!),
                  });
                  this.setProductId(productId);
                  this.setMode(PageViewMode.Update);
                  this.setCallState(CallState.Processed);
                  this.initTrackChanges({ waitForInitialValue: true });
                  break;
                case SaveButtonAction.SaveAndClose:
                  this.entityHeaderDataStore.closeEffect(
                    this.getCloseResultData({
                      dialogResult: {
                        type: ProductDetailsResultType.Created,
                        productId: productId,
                      },
                      pageResult: this.getRedirectToProductDetailsPageResult(productId!),
                    })
                  );
                  return;
              }
            },
            (err: HttpErrorResponse) => this.handleSaveError(err)
          )
        )
      )
    )
  );

  private readonly updateProductEffect = this.effect<{ saveActionType: SaveButtonAction }>(
    (origin$) =>
      origin$.pipe(
        tap(() => this.setCallState(CallState.Processing)),
        withLatestFrom(
          this.generalTabFormState$,
          this.additionalTabFormState$,
          this.accessModeTabFormState$,
          this.paymentStatusTabFormState$,
          this.productId$,
          this.subaccounts$,
          this.accountNumber$
        ),
        map(
          ([
            { saveActionType },
            generalTabFormState,
            additionalTabFormState,
            accessModeTabFormState,
            paymentStatusTabFormState,
            productId,
            subaccounts,
            accountNumber,
          ]) => ({
            payload: transformFormValueToProductUpdateDto(
              generalTabFormState!.value,
              additionalTabFormState!.value,
              accessModeTabFormState!.value,
              paymentStatusTabFormState!.value,
              subaccounts
            ),
            saveActionType,
            productId,
            accountNumber,
          })
        ),
        switchMap(({ payload, productId, saveActionType, accountNumber }) =>
          this.dataProvider.update(payload, productId!).pipe(
            tapResponse(
              () => {
                this.toastService.success('Product has been updated', 'Success', false);
                this.setCallState(CallState.Processed);

                switch (saveActionType) {
                  case SaveButtonAction.Save:
                    this.entityHeaderDataStore.setCloseResultData({
                      dialogResult: {
                        type: ProductDetailsResultType.Updated,
                        productId: productId!,
                      },
                      pageResult: this.getRedirectToProductDetailsPageResult(productId!),
                    });
                    this.getProduct(productId);
                    this.initTrackChanges({ waitForInitialValue: true });
                    break;
                  case SaveButtonAction.SaveAndClose:
                    this.trackChangesService.stopTrackingChanges(PRODUCT_DETAILS_TRACK_CHANGES_ID);

                    this.entityHeaderDataStore.closeEffect(
                      this.getCloseResultData({
                        dialogResult: {
                          type: ProductDetailsResultType.Updated,
                          productId: productId!,
                        },
                        pageResult: this.getRedirectToAccountPageResult(accountNumber),
                      })
                    );
                    return;
                }
              },
              (err: HttpErrorResponse) => this.handleSaveError(err)
            )
          )
        )
      )
  );

  private readonly saveProductEffect = this.effect<{ saveActionType: SaveButtonAction }>(
    (origin$) =>
      origin$.pipe(
        withLatestFrom(this.mode$),
        tap(([{ saveActionType }, mode]) => {
          switch (mode) {
            case PageViewMode.Create:
              this.addProductEffect({ saveActionType });
              break;
            case PageViewMode.Update:
              this.updateProductEffect({ saveActionType });
              break;
          }
        })
      )
  );

  readonly handleMenuItemAction = this.effect<{ menuItemType: ProductMenuActionTypes }>((origin$) =>
    origin$.pipe(
      withLatestFrom(this.productId$, this.mode$, this.accountNumber$),
      tap(([{ menuItemType }, productId, mode, accountNumber]) => {
        switch (menuItemType) {
          case ProductMenuActionTypes.OpenInNewWindow:
            this.navigateToProductDetailsPage(mode, productId, accountNumber);
            break;
          case ProductMenuActionTypes.CopyLink:
            this.copyProductDetailsPageLink(mode, productId, accountNumber);
            break;
          case ProductMenuActionTypes.Delete:
            this.deleteProduct(productId!);
            break;
        }
      })
    )
  );

  readonly deleteProduct = this.effect<Product['id']>((origin$) =>
    origin$.pipe(
      switchMap((productId) => {
        return this.dialogService
          .confirm({
            message: `Are you sure you want to delete the product "${productId}" and all its subparts?`,
            confirmBtnLabel: 'Delete',
            showActionBtn: false,
          })
          .afterClosed()
          .pipe(
            filter((confirmEvent) => confirmEvent === ConfirmationEventType.Confirm),
            tap(() => this.setCallState(CallState.Processing)),
            withLatestFrom(this.accountNumber$),
            switchMap(([, accountNumber]) =>
              this.dataProvider.deleteProduct(productId).pipe(
                tapResponse(
                  () => {
                    this.toastService.success('Product has been deleted', 'Success', false);

                    this.trackChangesService.stopTrackingChanges(PRODUCT_DETAILS_TRACK_CHANGES_ID);
                    this.entityHeaderDataStore.closeEffect(
                      this.getCloseResultData({
                        dialogResult: {
                          productId,
                          type: ProductDetailsResultType.Deleted,
                        },
                        pageResult: this.getRedirectToAccountPageResult(accountNumber),
                      })
                    );
                  },
                  (err: HttpErrorResponse) => {
                    this.setCallState(CallState.Error);
                    this.errorResponseHandlerService.applyErrors({ apiErrorResponse: err });
                  }
                )
              )
            )
          );
      })
    )
  );

  private readonly updateHeaderMenuItemsEffect = this.effect<{ mode: PageViewMode }>((origin$) =>
    origin$.pipe(
      tap(({ mode }) =>
        this.entityHeaderDataStore.updateHeaderMenuItemsEffect(
          getProductMenuItems(
            mode,
            this.permissionsService,
            this.isDialogContext ? [] : [ProductMenuActionTypes.OpenInNewWindow]
          )
        )
      )
    )
  );

  private navigateToProductDetailsPage(
    mode: PageViewMode,
    productId?: Product['id'],
    accountNumber?: string
  ): void {
    window.open(
      this.getProductUrl(mode, productId, accountNumber),
      '_blank',
      'noopener,noreferrer'
    );
  }

  private copyProductDetailsPageLink(
    mode: PageViewMode,
    productId?: Product['id'],
    accountNumber?: string
  ): void {
    const productLink = this.getProductUrl(mode, productId, accountNumber);
    navigator.clipboard
      .writeText(productLink)
      .then()
      .catch(() => this.toastService.error('Failed to copy link', 'Error'));
  }

  private handleInitError(error: HttpErrorResponse, accountNumber: string): void {
    this.errorResponseHandlerService.applyErrors({
      apiErrorResponse: error,
      httpStatusCodeToErrorMessageMapping: {
        [HttpStatusCode.NotFound]: 'Product not found',
      },
    });

    this.entityHeaderDataStore.closeEffect(
      this.getCloseResultData({
        dialogResult: null,
        pageResult: this.getRedirectToAccountPageResult(accountNumber),
      })
    );
  }

  private handleSaveError(error: HttpErrorResponse): void {
    // TODO: add error handling for minimum allowed users count when API is ready
    this.setCallState(CallState.Error);
    this.errorResponseHandlerService.applyErrors({ apiErrorResponse: error });
  }

  private getProductUrl(
    mode: PageViewMode,
    productId?: Product['id'],
    accountNumber?: string
  ): string {
    let route: string = '';

    switch (mode) {
      case PageViewMode.View:
      case PageViewMode.Update:
        route = getFullRoute(AppNavigableRoutes.ProductDetails, [productId!]);
        break;
      case PageViewMode.Create:
        route = getFullRoute(AppNavigableRoutes.ProductCreate, [accountNumber!]);
        break;
    }

    return window.location.origin + route;
  }

  private getCloseResultData(data: {
    dialogResult: ProductDetailsResultData;
    pageResult: PageResult;
  }): ProductDetailsResultData | PageResult {
    return this.isDialogContext ? data.dialogResult : data.pageResult;
  }

  private getRedirectToAccountPageResult(accountNumber: string | undefined): PageResult {
    // TODO: provide the redirect url from the caller
    return accountNumber
      ? {
          redirectUrl: getFullRoute(AppNavigableRoutes.Account, [accountNumber]),
          redirectParams: { tab: 'Products' },
        }
      : { redirectUrl: getFullRoute(AppNavigableRoutes.Accounts) };
  }

  private getRedirectToProductDetailsPageResult(productId: Product['id']): PageResult {
    return {
      redirectUrl: getFullRoute(AppNavigableRoutes.ProductDetails, [productId]),
    };
  }
}
