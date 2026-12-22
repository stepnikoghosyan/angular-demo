export interface ApiSearchResponse<T = any> {
  data: T[];
  paginationResponse: {
    elements: number;
    limit: number;
    offset: number;
    pages: number;
  };
}
