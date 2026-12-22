import { EntityFieldViewContext, EntityFieldViewValueType } from '@modules/entity-field-view';

import type { ErpProduct } from '../../../models';

export const PRODUCT_ERP_TAB_CONFIG: EntityFieldViewContext<ErpProduct>['dataMapperConfig'] = {
  fields: [
    {
      label: 'CC ID',
      valueType: EntityFieldViewValueType.Text,
      key: 'ccId',
      qaKey: 'erp-cc-id',
    },
    {
      label: 'Opportunity Number',
      valueType: EntityFieldViewValueType.Text,
      key: 'opportunityId',
      qaKey: 'erp-opportunity-number',
    },
    {
      label: 'Original ERP Contract',
      valueType: EntityFieldViewValueType.Text,
      key: 'originalErpContract',
      qaKey: 'original-erp-contract',
    },
    {
      label: 'Quote ID',
      valueType: EntityFieldViewValueType.Text,
      key: 'quoteId',
      qaKey: 'erp-quote-id',
    },
    {
      label: 'ERP Contract',
      valueType: EntityFieldViewValueType.Text,
      key: 'erpContract',
      qaKey: 'erp-contract',
    },
    {
      label: 'Delivery Document',
      valueType: EntityFieldViewValueType.Text,
      key: 'erpDelivery',
      qaKey: 'erp-delivery-document',
    },
    {
      label: 'CRM Contract',
      valueType: EntityFieldViewValueType.Text,
      key: 'crmContract',
      qaKey: 'erp-crm-contract',
    },
    {
      label: 'Creation Date',
      valueType: EntityFieldViewValueType.Date,
      key: 'erpCreatedAt',
      qaKey: 'erp-creation-date',
    },
    {
      label: 'Last Update Date',
      valueType: EntityFieldViewValueType.Date,
      key: 'erpUpdatedAt',
      qaKey: 'erp-last-update-date',
    },
  ],
};
