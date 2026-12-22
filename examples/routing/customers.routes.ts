import { Routes } from '@angular/router';

import { AppRoutes } from '@common/app-routes';
import { Permissions, permissionsGuard, PermissionsGuardData } from '@common/permissions';

const CUSTOMERS_ROUTES: Routes = [
  {
    path: '',
    loadChildren: () => import('../features/customer-list-page/shell/customer-list-page.routes'),
  },
  {
    path: AppRoutes.CustomerNumberPathVariable,
    children: [
      {
        path: '',
        loadChildren: () => import('../features/customer-page/shell/customer-page.routes'),
      },
      {
        path: AppRoutes.Products,
        loadChildren: () => import('../../products/shell/products.routes'),
        canActivate: [permissionsGuard],
        data: {
          permissions: [Permissions.PRODUCT_VIEW],
        } as PermissionsGuardData,
      },
    ],
  },
];

export default CUSTOMERS_ROUTES;
