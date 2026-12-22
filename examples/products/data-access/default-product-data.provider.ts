import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { BaseHttpService } from '@common/http-base/base-http.service';
import { SearchPayloadDto } from '@common/http-base/models/search-payload.model';

import {
  ProductCreateDto,
  ProductsBulkCreateDto,
  Product,
  ProductHierarchy,
  ProductHierarchyFilterQueryDto,
  UpdateProductDto,
} from '../models';

import { ProductDataProvider } from './product-data.provider';

/**
 * Represents Product data provider.
 */
@Injectable()
export class DefaultProductDataProvider
  extends BaseHttpService<Product>
  implements ProductDataProvider
{
  constructor(http: HttpClient) {
    super(http, 'products');
  }

  getHierarchyByAccountNumber(
    number: string,
    payload: SearchPayloadDto<ProductHierarchyFilterQueryDto>
  ): Observable<ProductHierarchy> {
    return this.searchAllEntities<ProductHierarchyFilterQueryDto>({
      payload,
      overrideEndpoint: `account/${number}/product-hierarchy/search`,
    });
  }

  getByProductId(productId: Product['id']): Observable<Product> {
    return this.getById({ id: productId });
  }

  create(payload: ProductCreateDto): Observable<{ productId: Product['id'] }> {
    return this.post<ProductCreateDto, { productId: Product['id'] }>({
      payload,
    });
  }

  createBulk(payload: ProductsBulkCreateDto): Observable<void> {
    return this.post<ProductsBulkCreateDto, void>({
      overrideEndpoint: `${this.ENDPOINT}/bulk`,
      payload,
    });
  }

  update(product: UpdateProductDto, productId: Product['id']): Observable<void> {
    return this.put<UpdateProductDto, void>({
      payload: product,
      id: productId,
    });
  }

  deleteProduct(productId: Product['id']): Observable<void> {
    return this.deleteById({ id: productId });
  }
}
