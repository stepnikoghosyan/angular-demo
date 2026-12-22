import { StatusUiModel } from '@controls/status/status.ui-model';

import { ProductStatus } from '../models';

export const PRODUCT_STATUS_UI_MODELS = {
  [ProductStatus.Active]: new StatusUiModel('Active', true, 'var(--blue-400)'),
  [ProductStatus.Inactive]: new StatusUiModel('Inactive', true, 'var(--bluegray-400)'),
  [ProductStatus.Suspended]: new StatusUiModel('Suspended', true, 'var(--red-400)'),
};
