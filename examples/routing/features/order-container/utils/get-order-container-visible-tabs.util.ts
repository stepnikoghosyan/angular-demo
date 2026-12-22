import { FeatureFlags, FeatureFlagsService } from '@common/feature-flags';
import { Permissions, PermissionsService } from '@common/permissions';

import { OrderContainerTabNames } from '../types';

interface TabVisibilityConfig {
  name: OrderContainerTabNames;
  featureFlags?: FeatureFlags[];
  permissions?: Permissions[];
}

const TAB_VISIBILITY_CONFIGS: TabVisibilityConfig[] = [
  {
    name: OrderContainerTabNames.Details,
  },
  {
    name: OrderContainerTabNames.Items,
    permissions: [Permissions.ORDER_VIEW],
  },
  {
    name: OrderContainerTabNames.Payments,
    featureFlags: [FeatureFlags.OrderPayments],
    permissions: [Permissions.PAYMENT_VIEW],
  },
  {
    name: OrderContainerTabNames.History,
    permissions: [Permissions.HISTORY_VIEW],
  },
];

/**
 * Gets the tabs of the order container the current user can see.
 *
 * @param featureFlagsService - Service to check feature flag status.
 * @param permissionsService - Service to check user permissions.
 * @returns Visible tab names in display order.
 */
export function getOrderContainerVisibleTabs(
  featureFlagsService: FeatureFlagsService,
  permissionsService: PermissionsService
): OrderContainerTabNames[] {
  return TAB_VISIBILITY_CONFIGS.filter((config) => {
    if (
      config.featureFlags?.length &&
      !config.featureFlags.every((flag) => featureFlagsService.isFlagEnabled(flag))
    ) {
      return false;
    }

    if (config.permissions?.length && !permissionsService.hasPermission(...config.permissions)) {
      return false;
    }

    return true;
  }).map((config) => config.name);
}

/**
 * Gets the index of a tab in the visible tabs list.
 *
 * @param tabName - Tab name to find.
 * @param visibleTabs - Visible tabs list.
 * @returns Index in `visibleTabs`, or -1 if the tab is hidden.
 */
export function getVisibleTabIndex(
  tabName: OrderContainerTabNames,
  visibleTabs: OrderContainerTabNames[]
): number {
  return visibleTabs.indexOf(tabName);
}

/**
 * Gets the tab name at an index of the visible tabs list.
 *
 * @param index - Tab index.
 * @param visibleTabs - Visible tabs list.
 * @returns Tab name, or `undefined` if the index is out of bounds.
 */
export function getVisibleTabAtIndex(
  index: number,
  visibleTabs: OrderContainerTabNames[]
): OrderContainerTabNames | undefined {
  return visibleTabs[index];
}
