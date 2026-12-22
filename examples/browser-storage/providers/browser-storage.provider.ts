import { makeEnvironmentProviders } from '@angular/core';

import { BrowserStorageService } from '../browser-storage.service';

import {
  BrowserStorageConfigToken,
  DEFAULT_BROWSER_STORAGE_CONFIG,
  IBrowserStorageConfig,
} from './browser-storage-config.provider';

function provideBrowserStorage(config: IBrowserStorageConfig = DEFAULT_BROWSER_STORAGE_CONFIG) {
  return makeEnvironmentProviders([
    { provide: BrowserStorageConfigToken, useValue: config },
    BrowserStorageService,
  ]);
}

export { provideBrowserStorage };
