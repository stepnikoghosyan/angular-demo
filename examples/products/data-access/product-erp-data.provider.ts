import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { BaseHttpService } from '@common/http-base/base-http.service';

import type { EntityFieldViewDataProvider } from '@modules/entity-field-view';

import { ErpProduct } from '../models';

@Injectable()
export class ProductErpDataProvider
  extends BaseHttpService<ErpProduct>
  implements EntityFieldViewDataProvider<ErpProduct>
{
  constructor(http: HttpClient) {
    super(http, 'erp-entitlement');
  }

  getEntityByParentEntityId(productId: number): Observable<ErpProduct> {
    return this.get<ErpProduct>({
      overrideEndpoint: `products/${productId}/${this.ENDPOINT}`,
    });
  }
}
