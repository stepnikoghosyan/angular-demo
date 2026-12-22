import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { filter, map, tap } from 'rxjs';

import { Store } from '@ngrx/store';

import { SaveButtonTypes } from '@controls/buttons/save-button';
import { EntityHeaderDataStore } from '@controls/entity-header-data';
import { PageContainerModule } from '@controls/page-container';

import { AppRoutes } from '@common/app-routes';
import { PageViewMode } from '@common/page-view-mode.model';
import { Permissions, PermissionsService } from '@common/permissions';

import { AppState, PageTitleActions } from '@app-state';

import {
  PRODUCT_DETAILS_DATA,
  ProductDetailsContainerComponent,
  ProductDetailsData,
} from '../product-details-container';

@Component({
  selector: 'app-product-edit-page',
  standalone: true,
  imports: [AsyncPipe, PageContainerModule, ProductDetailsContainerComponent],
  templateUrl: './product-edit-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: PRODUCT_DETAILS_DATA,
      useFactory: (): ProductDetailsData => {
        const route = inject(ActivatedRoute);

        const productId = route.paramMap.pipe(
          filter((paramMap) => !!paramMap.get(AppRoutes.ProductIdPathVariable.replace(':', ''))),
          map((paramMap) => +paramMap.get(AppRoutes.ProductIdPathVariable.replace(':', ''))!)
        );

        return {
          productId$: productId,
          saveButtonType: SaveButtonTypes.Save,
          mode: inject(PermissionsService).hasPermission(Permissions.PRODUCT_EDIT)
            ? PageViewMode.Update
            : PageViewMode.View,
        };
      },
    },
  ],
})
export class ProductEditPageComponent implements OnInit {
  protected readonly pageTitle$ = this.entityHeaderDataStore.defaultHeaderTitle$;
  protected readonly pageSubtitle$ = this.entityHeaderDataStore.defaultHeaderSubtitle$;
  protected readonly pageDescription$ = this.entityHeaderDataStore.defaultHeaderDescription$;
  protected readonly showSaveButtons$ = this.entityHeaderDataStore.defaultShowSaveButtons$;

  constructor(
    private readonly entityHeaderDataStore: EntityHeaderDataStore,
    private readonly appStore: Store<AppState>,
    private readonly permissionsService: PermissionsService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.permissionsService.currentUserPermissions$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(() => this.permissionsService.hasPermission(Permissions.PRODUCT_EDIT)),
        tap((isEditing) => {
          const pageTitle = isEditing ? 'Edit Product' : 'Product Details';

          this.appStore.dispatch(PageTitleActions.updatePageTitle({ pageTitle }));
        })
      )
      .subscribe();
  }
}
