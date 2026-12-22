export interface ApiPaginationResponse<T = any> {
  items: T[];
  totalItemsCount: number;
}
