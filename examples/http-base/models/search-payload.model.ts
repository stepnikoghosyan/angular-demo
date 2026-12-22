import { ApiPaginationParams } from '@common/http-base/models/pagination-params.model';
import { ApiSortingParams } from '@common/http-base/models/sorting-params.model';

export interface SearchPayloadDto<T> {
  filterRequest: T;
  paginationRequest: ApiPaginationParams;
  sortingRequest?: ApiSortingParams;
}
