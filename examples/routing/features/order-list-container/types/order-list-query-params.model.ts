import { OrderStatusFilterType } from '@modules/orders/models';

export interface OrderListQueryParams {
  search?: string;
  status?: OrderStatusFilterType;
  createdWithin?: number;
  page?: number;
}
