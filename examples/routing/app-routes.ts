/**
 * `ROUTES_CONFIG` maps `AppNavigableRoutes` to a string url which is constructed by using `AppRoutes`.
 * Even if `AppRoutes` value and `ROUTES_CONFIG` values match - do implement mapping instead of using `AppRoutes` with `getFullRoute`
 */

/**
 * Intended to be used for route configs.
 * Values are fragments of which app routing is constructed.
 * */
export enum AppRoutes {
  Auth = 'auth',
  Login = 'login',

  Customers = 'customers',
  Products = 'products',
  ProductVariants = 'product-variants',
  Categories = 'categories',
  Orders = 'orders',
  Users = 'users',
  Reports = 'reports',

  /** Shared */
  Create = 'create',
  View = 'view',
  NotFound = 'not-found',
  NoPermissions = 'no-permissions',

  /** Path Variables */
  CustomerNumberPathVariable = ':customerNumber',
  ProductIdPathVariable = ':productId',
  ProductVariantIdPathVariable = ':productVariantId',
  OrderIdPathVariable = ':orderId',
  UserIdPathVariable = ':userId',
}

/**
 * Intended to be used with `getFullRoute` helper function for navigation.
 * Values are identifiers for pages where user can navigate to, they do not show route url
 */
export enum AppNavigableRoutes {
  Auth = 'Auth',
  Login = 'Login',

  Customers = 'Customers',
  Customer = 'Customer',

  ProductDetails = 'ProductDetails',
  ProductCreate = 'ProductCreate',

  ProductVariantDetails = 'ProductVariantDetails',
  ProductVariantCreate = 'ProductVariantCreate',

  Categories = 'Categories',

  Orders = 'Orders',
  OrderDetails = 'OrderDetails',

  Users = 'Users',
  UserDetails = 'UserDetails',

  Reports = 'Reports',

  NotFound = 'NotFound',
  NoPermissions = 'NoPermissions',
}

export const ROUTES_CONFIG: { [key in AppNavigableRoutes]: string } = {
  [AppNavigableRoutes.Auth]: AppRoutes.Auth,
  [AppNavigableRoutes.Login]: `${AppRoutes.Auth}/${AppRoutes.Login}`,

  [AppNavigableRoutes.Customers]: AppRoutes.Customers,
  [AppNavigableRoutes.Customer]: `${AppRoutes.Customers}/${AppRoutes.CustomerNumberPathVariable}`,

  [AppNavigableRoutes.ProductDetails]: `${AppRoutes.Products}/${AppRoutes.ProductIdPathVariable}`,
  [AppNavigableRoutes.ProductCreate]: `${AppRoutes.Customers}/${AppRoutes.CustomerNumberPathVariable}/${AppRoutes.Products}/${AppRoutes.Create}`,

  [AppNavigableRoutes.ProductVariantDetails]: `${AppRoutes.ProductVariants}/${AppRoutes.ProductVariantIdPathVariable}`,
  [AppNavigableRoutes.ProductVariantCreate]: `${AppRoutes.Products}/${AppRoutes.ProductIdPathVariable}/${AppRoutes.ProductVariants}/${AppRoutes.Create}`,

  [AppNavigableRoutes.Categories]: AppRoutes.Categories,

  [AppNavigableRoutes.Orders]: AppRoutes.Orders,
  [AppNavigableRoutes.OrderDetails]: `${AppRoutes.Orders}/${AppRoutes.OrderIdPathVariable}`,

  [AppNavigableRoutes.Users]: AppRoutes.Users,
  [AppNavigableRoutes.UserDetails]: `${AppRoutes.Users}/${AppRoutes.UserIdPathVariable}`,

  [AppNavigableRoutes.Reports]: AppRoutes.Reports,

  [AppNavigableRoutes.NotFound]: AppRoutes.NotFound,
  [AppNavigableRoutes.NoPermissions]: AppRoutes.NoPermissions,
};

/**
 * Path variables of each parameterized route, in the order they appear in its url.
 * Routes without an entry take no path variables.
 */
interface RouteResolveArguments {
  [AppNavigableRoutes.Customer]: [customerNumber: string];
  [AppNavigableRoutes.ProductDetails]: [productId: number];
  [AppNavigableRoutes.ProductCreate]: [customerNumber: string];
  [AppNavigableRoutes.ProductVariantDetails]: [productVariantId: number];
  [AppNavigableRoutes.ProductVariantCreate]: [productId: number];
  [AppNavigableRoutes.OrderDetails]: [orderId: string];
  [AppNavigableRoutes.UserDetails]: [userId: number];
}

/**
 * Builds an absolute url of a navigable route and substitutes its path variables.
 *
 * @param route - Navigable route identifier.
 * @param pathVariables - Path variable values, required only for parameterized routes.
 * @returns Absolute url, e.g. `/customers/C-1001/products/create`.
 *
 * @example
 * getFullRoute(AppNavigableRoutes.Orders); // '/orders'
 * getFullRoute(AppNavigableRoutes.ProductCreate, ['C-1001']); // '/customers/C-1001/products/create'
 */
export function getFullRoute<R extends AppNavigableRoutes>(
  route: R,
  ...pathVariables: R extends keyof RouteResolveArguments ? [RouteResolveArguments[R]] : []
): string {
  const fullRoute = `/${ROUTES_CONFIG[route] || route}`;

  if (!fullRoute.includes(':')) {
    return fullRoute;
  }

  const _pathVariables = pathVariables[0];
  if (!_pathVariables || !_pathVariables.length) {
    return fullRoute;
  }

  const paths = fullRoute.split('/');

  let nextArgIndex = 0;

  paths.forEach((item, index) => {
    if (item.startsWith(':')) {
      paths[index] = `${_pathVariables[nextArgIndex++]}`;
    }
  });

  return paths.join('/');
}
