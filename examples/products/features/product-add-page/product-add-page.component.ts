import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { EMPTY, filter, map } from 'rxjs';

import { Store } from '@ngrx/store';

import { SaveButtonTypes } from '@controls/buttons/save-button';
import { EntityHeaderDataStore } from '@controls/entity-header-data';
import { PageContainerModule } from '@controls/page-container';

import { AppRoutes } from '@common/app-routes';
import { PageViewMode } from '@common/page-view-mode.model';

import { AppState, PageTitleActions } from '@app-state';

import {
  PRODUCT_DETAILS_DATA,
  ProductDetailsContainerComponent,
  ProductDetailsData,
} from '../product-details-container';

@Component({
  selector: 'app-product-add-page',
  standalone: true,
  imports: [AsyncPipe, PageContainerModule, ProductDetailsContainerComponent],
  templateUrl: './product-add-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PRODUCT_DETAILS_DATA,
      useFactory: (): ProductDetailsData => {
        const accountNumber$ = inject(ActivatedRoute).paramMap.pipe(
          filter(
            (paramMap) => !!paramMap.get(AppRoutes.AccountNumberPathVariable.replace(':', ''))
          ),
          map((paramMap) => paramMap.get(AppRoutes.AccountNumberPathVariable.replace(':', ''))!)
        );

        return {
          productId$: EMPTY,
          saveButtonType: SaveButtonTypes.Save,
          mode: PageViewMode.Create,
          accountNumber$,
        };
      },
    },
  ],
})
export class ProductAddPageComponent {
  protected readonly pageDescription$ = this.entityHeaderDataStore.defaultHeaderDescription$;

  constructor(
    private readonly entityHeaderDataStore: EntityHeaderDataStore,
    readonly appStore: Store<AppState>
  ) {
    appStore.dispatch(PageTitleActions.updatePageTitle({ pageTitle: 'Add Product' }));
  }
}
