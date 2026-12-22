export interface ProductsBulkCreateItemDto {
  accountNumber: string;
  categoryCode: string;
  activationDate: string;
  terminationDate: string;
  timeout: number;
}

export interface ProductsBulkCreateDto {
  createProducts: ProductsBulkCreateItemDto[];
}
