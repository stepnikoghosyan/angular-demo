import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { Observable } from 'rxjs';

import { TabViewModule } from 'primeng/tabview';

import { DialogSpinnerModule } from '@controls/dialog-spinner';
import { AppTabPanelTitleErrorDirective } from '@controls/tab-panel-error';

import { FeatureFlagDirective, FeatureFlags } from '@common/feature-flags';
import { Permissions, PermissionsDirective } from '@common/permissions';

import { AccessModeComponent, AccessModeFormState } from '@modules/access-mode';
import {
  EntityFieldViewContainerComponent,
  provideEntityFieldViewContext,
  provideEntityFieldViewDataAccess,
} from '@modules/entity-field-view';
import { EntityListWithSelectContainerComponent } from '@modules/entity-list-with-select';
import {
  HISTORY_FEATURE_DATA_TOKEN,
  HistoryContainerModule,
  HistoryEventGroupType,
  HistoryFeatureData,
} from '@modules/history';
import { PaymentStatusComponent, PaymentStatusFormState } from '@modules/payment-status';
import { SUBACCOUNT_DATA_PROVIDER_TOKEN } from '@modules/subaccount/data-access';
import { SubaccountSelectionItem } from '@modules/subaccount/models';

import { ProductErpDataProvider } from '../../data-access';
import { ErpProduct, Product } from '../../models';

import { getProductSubaccountsConfig } from './configs';
import { PRODUCT_ERP_TAB_CONFIG } from './constants';
import {
  ProductDetailsAdditionalComponent,
  ProductDetailsAdditionalFormState,
} from './features/product-details-additional';
import {
  ProductDetailsFormState,
  ProductDetailsGeneralComponent,
} from './features/product-details-general';
import { PRODUCT_DETAILS_CONTAINER_STATE_PROVIDER, ProductDetailsContainerStore } from './store';

@Component({
  standalone: true,
  selector: 'app-product-details-container',
  templateUrl: './product-details-container.component.html',
  styleUrls: ['./product-details-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    DialogSpinnerModule,
    TabViewModule,
    HistoryContainerModule,
    PermissionsDirective,
    ProductDetailsGeneralComponent,
    EntityListWithSelectContainerComponent,
    AppTabPanelTitleErrorDirective,
    AccessModeComponent,
    ProductDetailsAdditionalComponent,
    PaymentStatusComponent,
    EntityFieldViewContainerComponent,
    FeatureFlagDirective,
  ],
  providers: [
    PRODUCT_DETAILS_CONTAINER_STATE_PROVIDER,
    ProductDetailsContainerStore,
    {
      provide: HISTORY_FEATURE_DATA_TOKEN,
      useFactory: (): HistoryFeatureData => {
        return {
          entityIdentifier$: inject(ProductDetailsContainerStore).productId$ as Observable<
            Product['id']
          >,
          historyGroupType: HistoryEventGroupType.Product,
          includeFilters: { fromDate: true, toDate: true },
        };
      },
    },
    provideEntityFieldViewContext<ErpProduct>(() => ({
      parentEntityIdentifier$: inject(ProductDetailsContainerStore).productId$ as Observable<
        Product['id']
      >,
      dataMapperConfig: PRODUCT_ERP_TAB_CONFIG,
    })),
    provideEntityFieldViewDataAccess(ProductErpDataProvider),
  ],
})
export class ProductDetailsContainerComponent {
  /** Dependencies */
  private readonly subaccountDataProvider = inject(SUBACCOUNT_DATA_PROVIDER_TOKEN);

  /** Properties */
  protected readonly product$ = this.store.product$;
  protected readonly mode$ = this.store.mode$;
  protected readonly showLoader$ = this.store.showLoader$;
  protected readonly showAdditionalTabError$ = this.store.showAdditionalTabError$;
  protected readonly showAccessModeTabError$ = this.store.showAccessModeTabError$;
  protected readonly showPaymentStatusTabError$ = this.store.showPaymentStatusTabError$;
  protected readonly showDetailsTabError$ = this.store.showDetailsTabError$;
  protected readonly showHistoryTab$ = this.store.showHistoryTab$;
  protected readonly currentNumberUsers$ = this.store.currentNumberUsers$;
  protected readonly subaccountsCountOnTab$ = this.store.subaccountsCountOnTab$;
  protected readonly disablePaymentStatusTab$ = this.store.disablePaymentStatusTab$;
  protected readonly disableAllowToAssignUsersInput$ = this.store.disableAllowToAssignUsersInput$;
  protected readonly showErpTab$ = this.store.showErpTab$;

  protected readonly PERMISSIONS = Permissions;
  protected readonly FEATURE_FLAGS = FeatureFlags;
  protected readonly subaccountsConfig = getProductSubaccountsConfig(
    this.store,
    this.subaccountDataProvider
  );

  constructor(private readonly store: ProductDetailsContainerStore) {}

  protected onGeneralTabFormValueUpdated(formState: ProductDetailsFormState): void {
    this.store.setGeneralTabFormState(formState);
  }

  protected onAdditionalTabFormValueUpdated(formState: ProductDetailsAdditionalFormState): void {
    this.store.setAdditionalTabFormState(formState);
  }

  protected onPaymentStatusTabFormValueUpdated(formState: PaymentStatusFormState): void {
    this.store.setPaymentStatusTabFormState(formState);
  }

  protected onAccessModeTabFormValueUpdated(formState: AccessModeFormState): void {
    this.store.setAccessModeTabFormState(formState);
  }

  protected onSubaccountsListDataChange(value: SubaccountSelectionItem[]): void {
    this.store.setSubaccounts(
      value.map((item) => ({
        subaccountNumber: item.number,
        subaccountName: item.name,
      }))
    );
  }
}
