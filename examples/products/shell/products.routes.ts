import { Routes } from '@angular/router';

import { AppRoutes } from '@common/app-routes';
import { Permissions, permissionsGuard, PermissionsGuardData } from '@common/permissions';

const PRODUCTS_ROUTES: Routes = [
  {
    path: AppRoutes.Create,
    loadChildren: () => import('../features/product-add-page/shell/product-add-page.routes'),
    canActivate: [permissionsGuard],
    data: {
      permissions: [Permissions.PRODUCT_CREATE],
    } as PermissionsGuardData,
  },
  {
    path: AppRoutes.ProductIdPathVariable,
    children: [
      {
        path: '',
        loadChildren: () => import('../features/product-edit-page/shell/product-edit-page.routes'),
        canActivate: [permissionsGuard],
        data: {
          permissions: [Permissions.PRODUCT_VIEW, Permissions.PRODUCT_EDIT],
        } as PermissionsGuardData,
      },
      {
        path: AppRoutes.ProductVariants,
        loadChildren: () => import('../../product-variants/shell/product-variants.routes'),
      },
    ],
  },
];

export default PRODUCTS_ROUTES;
