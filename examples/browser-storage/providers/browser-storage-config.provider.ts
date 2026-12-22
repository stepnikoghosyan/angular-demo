import { InjectionToken } from '@angular/core';

import { StorageTypes } from '../types';

interface IBrowserStorageConfig {
  /** Type of storage.
   * Default: {@link StorageTypes.BrowserSessionStorage}
   */
  type: StorageTypes;
}

const DEFAULT_BROWSER_STORAGE_CONFIG: IBrowserStorageConfig = {
  type: StorageTypes.BrowserSessionStorage,
};

const BrowserStorageConfigToken = new InjectionToken<IBrowserStorageConfig>(
  'BrowserStorageConfigToken'
);

export type { IBrowserStorageConfig };
export { DEFAULT_BROWSER_STORAGE_CONFIG, BrowserStorageConfigToken };
