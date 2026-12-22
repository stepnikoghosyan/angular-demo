import { Routes } from '@angular/router';

import { AppAnimatedRouteNames, ROUTE_ANIMATION_DATA_KEY } from '@common/animations';
import { AppNavigableRoutes, AppRoutes, getFullRoute } from '@common/app-routes';
import { featureFlagGuard, FeatureFlagGuardData, FeatureFlags } from '@common/feature-flags';
import {
  firstAccessibleRouteGuard,
  Permissions,
  permissionsGuard,
  PermissionsGuardData,
} from '@common/permissions';

import { authGuard, notAuthGuard } from '@modules/auth/guards';
import { MainLayoutComponent } from '@modules/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: AppRoutes.Auth,
    canActivate: [notAuthGuard],
    loadChildren: () => import('./modules/auth/shell/auth.routes'),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: AppRoutes.Customers,
        loadChildren: () => import('./modules/customers/shell/customers.routes'),
        canActivate: [permissionsGuard],
        data: {
          ...({
            title: 'Customers',
            permissions: [Permissions.CUSTOMER_VIEW],
            [ROUTE_ANIMATION_DATA_KEY]: AppAnimatedRouteNames[AppNavigableRoutes.Customers],
          } as PermissionsGuardData),
        },
      },
      {
        path: AppRoutes.Products,
        loadChildren: () => import('./modules/products/shell/products.routes'),
      },
      {
        path: AppRoutes.ProductVariants,
        loadChildren: () => import('./modules/product-variants/shell/product-variants.routes'),
      },
      {
        path: AppRoutes.Categories,
        loadChildren: () =>
          import('./modules/categories/shell/categories.module').then((m) => m.CategoriesModule),
        canActivate: [permissionsGuard],
        data: {
          title: 'Categories',
          permissions: [Permissions.CATEGORY_VIEW],
        } as PermissionsGuardData,
      },
      {
        path: AppRoutes.Orders,
        loadChildren: () =>
          import('./modules/orders/shell/orders.routes').then((m) => m.ORDERS_ROUTES),
        canActivate: [featureFlagGuard, permissionsGuard],
        data: {
          title: 'Orders',
          ...({ flag: FeatureFlags.Orders } as FeatureFlagGuardData),
          ...({ permissions: [Permissions.ORDER_VIEW] } as PermissionsGuardData),
        },
      },
      {
        path: AppRoutes.Users,
        loadChildren: () => import('./modules/users/shell/users.routes'),
        canActivate: [permissionsGuard],
        data: {
          title: 'Users',
          permissions: [Permissions.USER_VIEW],
        } as PermissionsGuardData,
      },
      {
        path: AppRoutes.Reports,
        loadComponent: () =>
          import('./modules/reports/features/reports-page').then((c) => c.ReportsPageComponent),
        canActivate: [featureFlagGuard, permissionsGuard],
        data: {
          title: 'Reports',
          ...({ flag: FeatureFlags.Reports } as FeatureFlagGuardData),
          ...({ permissions: [Permissions.REPORT_VIEW] } as PermissionsGuardData),
        },
      },
      {
        path: AppRoutes.NoPermissions,
        loadComponent: () =>
          import('./modules/no-permissions/no-permissions-page.component').then(
            (c) => c.NoPermissionsPageComponent
          ),
      },
      {
        path: AppRoutes.NotFound,
        loadComponent: () =>
          import('./modules/not-found/not-found-page.component').then(
            (c) => c.NotFoundPageComponent
          ),
      },
      {
        path: '**',
        canActivate: [firstAccessibleRouteGuard],
        children: [], // trick to dynamically redirect to first accessible route
      },
    ],
  },
  {
    path: '**',
    redirectTo: getFullRoute(AppNavigableRoutes.Auth),
  },
];
