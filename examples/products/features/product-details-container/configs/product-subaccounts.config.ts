import { combineLatest, map } from 'rxjs';

import { PrimeIcons } from 'primeng/api';

import { EntityListWithSelectFeatureConfig } from '@modules/entity-list-with-select';
import { SUBACCOUNT_SELECTION_CONFIG } from '@modules/subaccount/constants';
import { SubaccountDataProvider } from '@modules/subaccount/data-access';
import { Subaccount, SubaccountSelectionItem } from '@modules/subaccount/models';

import { ProductDetailsContainerStore } from '../store';

export function getProductSubaccountsConfig(
  store: ProductDetailsContainerStore,
  subaccountDataProvider: SubaccountDataProvider
): EntityListWithSelectFeatureConfig<SubaccountSelectionItem, Subaccount, string> {
  return {
    ...SUBACCOUNT_SELECTION_CONFIG,
    context$: store.accountNumber$,
    loadAvailableItems$: (accountNumber) => subaccountDataProvider.getByAccount(accountNumber),
    readOnly$: store.isViewMode$,
    selectedItems$: store.product$.pipe(
      map(
        (data) =>
          data?.subaccounts.items.map((item) => ({
            number: item.subaccountNumber,
            name: item.subaccountName,
          })) || []
      )
    ),
    dialogHeader$: combineLatest([store.productId$, store.accountNumber$]).pipe(
      map(([id, accountNumber]) => ({
        subtitle: `Product ${id}`,
        subtitleIcon: PrimeIcons.BOX,
        subtitleIconColor: 'var(--color-product)',
        description: `Account ${accountNumber ?? ''}`,
        colorMarkBgClass: 'bg-cyan-600',
      }))
    ),
  };
}
