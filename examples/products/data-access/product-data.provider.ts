import { Observable } from 'rxjs';

import { SearchPayloadDto } from '@common/http-base/models/search-payload.model';

import {
  ProductCreateDto,
  ProductsBulkCreateDto,
  Product,
  ProductHierarchy,
  ProductHierarchyFilterQueryDto,
  UpdateProductDto,
} from '../models';

/**
 * Represents a Product data provider.
 */
export interface ProductDataProvider {
  /**
   * Gets all nested data hierarchy in an account entity
   */
  getHierarchyByAccountNumber(
    number: string,
    payload: SearchPayloadDto<ProductHierarchyFilterQueryDto>
  ): Observable<ProductHierarchy>;

  /**
   * Gets a single domain entity by its unique number.
   * @param productId Unique number of the entity. {@link Product.id}
   */
  getByProductId(productId: Product['id']): Observable<Product>;

  /**
   * Add a new Product entity
   * @param payload DTO to be sent to API
   */
  create(payload: ProductCreateDto): Observable<{ productId: Product['id'] }>;

  /**
   * Creates new Product entities
   * @param payload DTO to be sent to API
   */
  createBulk(payload: ProductsBulkCreateDto): Observable<void>;

  /**
   * Updates a single domain entity by its unique number.
   * @param product Domain entity with values to be updated
   * @param productId Unique number of the entity. {@link Product.id}
   */
  update(product: UpdateProductDto, productId: Product['id']): Observable<void>;

  /**
   * Delete a single domain entity by its unique number.
   * @param productId Unique number of the entity.
   */
  deleteProduct(productId: Product['id']): Observable<void>;
}
