import { CallState } from '@common/call-state';

import { Order } from '@modules/orders/models';

export interface OrderContainerState {
  callState: CallState;
  orderId: Order['id'] | null;
  order: Order | null;
  activeTabIndex: number;
}
