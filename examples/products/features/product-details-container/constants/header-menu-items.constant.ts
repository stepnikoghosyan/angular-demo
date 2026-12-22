import {
  AppMenuItem,
  getHeaderMenuActionItem,
  constructHeaderMenuItems,
  MenuItemName,
} from '@common/menu-item';
import { PageViewMode } from '@common/page-view-mode.model';
import { Permissions, PermissionsInput, PermissionsService } from '@common/permissions';

import { ProductMenuActionTypes } from '../models';

const CONTEXT_MENU_ITEM_TO_PERMISSION_MAPPING: {
  [key in ProductMenuActionTypes]: {
    modes: PageViewMode[];
    permissionMapping: PermissionsInput;
  };
} = {
  [ProductMenuActionTypes.OpenInNewWindow]: {
    modes: [PageViewMode.View, PageViewMode.Create, PageViewMode.Update],
    permissionMapping: [Permissions.PRODUCT_VIEW, Permissions.PRODUCT_EDIT],
  },
  [ProductMenuActionTypes.CopyLink]: {
    modes: [PageViewMode.View, PageViewMode.Create, PageViewMode.Update],
    permissionMapping: [Permissions.PRODUCT_VIEW, Permissions.PRODUCT_EDIT],
  },
  [ProductMenuActionTypes.Delete]: {
    modes: [PageViewMode.Update],
    permissionMapping: [Permissions.PRODUCT_DELETE],
  },
};

const PRODUCT_MENU_ITEMS = {
  [MenuItemName.NewWindow]: getHeaderMenuActionItem(
    MenuItemName.NewWindow,
    ProductMenuActionTypes.OpenInNewWindow
  ),
  [MenuItemName.CopyLink]: getHeaderMenuActionItem(
    MenuItemName.CopyLink,
    ProductMenuActionTypes.CopyLink
  ),
  [MenuItemName.Delete]: getHeaderMenuActionItem(
    MenuItemName.Delete,
    ProductMenuActionTypes.Delete
  ),
  [MenuItemName.Separator]: getHeaderMenuActionItem(MenuItemName.Separator),
};

const PRODUCT_MENU_CONFIG: AppMenuItem[][] = [
  [PRODUCT_MENU_ITEMS[MenuItemName.NewWindow], PRODUCT_MENU_ITEMS[MenuItemName.CopyLink]],
  [PRODUCT_MENU_ITEMS[MenuItemName.Delete]],
];

export function getProductMenuItems(
  mode: PageViewMode,
  permissionsService: PermissionsService,
  filterOutMenuItems: ProductMenuActionTypes[] = []
): AppMenuItem[] | null {
  return constructHeaderMenuItems<ProductMenuActionTypes>({
    mode,
    permissionsService,
    filterOutMenuItems,
    itemsListConfig: PRODUCT_MENU_CONFIG,
    menuItemToConditionsMapping: CONTEXT_MENU_ITEM_TO_PERMISSION_MAPPING,
  });
}
