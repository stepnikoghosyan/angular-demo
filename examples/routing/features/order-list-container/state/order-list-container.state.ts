import { CallState } from '@common/call-state';

import { Order, OrderStatusFilterType } from '@modules/orders/models';

export interface OrderListContainerState {
  callState: CallState;
  orders: Order[];
  filters: {
    search: string;
    status: OrderStatusFilterType;
    createdWithinDays: number | null;
  };
  offset: number;
  pageSize: number;
  /** Row to highlight after returning from the order page */
  highlightedRowId: Order['id'] | null;
}
