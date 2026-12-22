import {
  DEFAULT_BROWSER_STORAGE_CONFIG,
  IBrowserStorageConfig,
  BrowserStorageConfigToken,
} from './browser-storage-config.provider';
import { provideBrowserStorage } from './browser-storage.provider';

export type { IBrowserStorageConfig };
export { DEFAULT_BROWSER_STORAGE_CONFIG, BrowserStorageConfigToken };
export { provideBrowserStorage };
