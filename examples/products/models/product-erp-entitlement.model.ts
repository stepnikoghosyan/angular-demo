export interface ErpProduct {
  originalErpContract: string;
  erpContract: string;
  erpDelivery: string;
  crmContract: string;
  opportunityId: string;
  quoteId: string;
  ccId: string;
  /** ISO date string, e.g. `2026-02-09T08:53:18.114Z` */
  erpCreatedAt: string;
  /** ISO date string, e.g. `2026-02-09T08:53:18.114Z` */
  erpUpdatedAt: string;
}
