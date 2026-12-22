import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { APP_DIALOG_DATA, AppDialogModule } from '@controls/dialog';
import { EntityHeaderDataStore } from '@controls/entity-header-data';

import {
  PRODUCT_DETAILS_DATA,
  ProductDetailsContainerComponent,
  ProductDetailsResultData,
} from '../product-details-container';

@Component({
  selector: 'app-product-manage-dialog',
  standalone: true,
  imports: [AppDialogModule, ProductDetailsContainerComponent, AsyncPipe],
  templateUrl: './product-manage-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PRODUCT_DETAILS_DATA,
      useExisting: APP_DIALOG_DATA,
    },
  ],
})
export class ProductManageDialogComponent {
  readonly dialogHeaderTitle$ = this.entityHeaderDataStore.defaultHeaderTitle$;
  readonly dialogHeaderSubtitle$ = this.entityHeaderDataStore.defaultHeaderSubtitle$;
  readonly dialogHeaderDescription$ = this.entityHeaderDataStore.defaultHeaderDescription$;
  readonly showSaveButtons$ = this.entityHeaderDataStore.defaultShowSaveButtons$;
  readonly tagsLoading$ = this.entityHeaderDataStore.tagsLoading$;
  readonly tagsList$ = this.entityHeaderDataStore.tagsList$;

  constructor(
    private readonly entityHeaderDataStore: EntityHeaderDataStore<ProductDetailsResultData>
  ) {}
}
