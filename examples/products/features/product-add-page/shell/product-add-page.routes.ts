import { Routes } from '@angular/router';

import { canLeaveGuard } from '@guards/can-leave.guard';

import { routesWithEntityHeaderDataProviders } from '@controls/page-container';

import { PRODUCT_DETAILS_TRACK_CHANGES_ID } from '../../product-details-container';
import { ProductAddPageComponent } from '../product-add-page.component';
import { AccountResolver } from '../services';

const PRODUCT_ADD_PAGE_ROUTES: Routes = routesWithEntityHeaderDataProviders([
  {
    path: '',
    component: ProductAddPageComponent,
    canDeactivate: [canLeaveGuard],
    resolve: { account: AccountResolver },
    data: {
      trackingIdentifier: PRODUCT_DETAILS_TRACK_CHANGES_ID,
    },
  },
]);

export default PRODUCT_ADD_PAGE_ROUTES;
