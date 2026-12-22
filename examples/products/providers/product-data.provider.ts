import { HttpClient } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';

import { DefaultProductDataProvider, ProductDataProvider } from '../data-access';

export const PRODUCT_DATA_PROVIDER_TOKEN = new InjectionToken<ProductDataProvider>(
  'PRODUCT_DATA_PROVIDER_TOKEN',
  {
    providedIn: 'root',
    factory: () => new DefaultProductDataProvider(inject(HttpClient)),
  }
);
