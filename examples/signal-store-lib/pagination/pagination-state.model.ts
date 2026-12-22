interface IEmsPaginationState {
  pagination: {
    pageIndex: number;
    pageSize: number;
    pageSizeOptions: number[];
    totalItems: number;
  };
}

export type { IEmsPaginationState };
