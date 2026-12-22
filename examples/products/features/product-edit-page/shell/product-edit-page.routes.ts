import { Routes } from '@angular/router';

import { canLeaveGuard } from '@guards/can-leave.guard';

import { routesWithEntityHeaderDataProviders } from '@controls/page-container';

import { PRODUCT_DETAILS_TRACK_CHANGES_ID } from '../../product-details-container';
import { ProductEditPageComponent } from '../product-edit-page.component';

export const PRODUCT_EDIT_PAGE_ROUTES: Routes = routesWithEntityHeaderDataProviders([
  {
    path: '',
    component: ProductEditPageComponent,
    canDeactivate: [canLeaveGuard],
    data: {
      trackingIdentifier: PRODUCT_DETAILS_TRACK_CHANGES_ID,
    },
  },
]);

export default PRODUCT_EDIT_PAGE_ROUTES;
