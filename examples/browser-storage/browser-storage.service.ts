import { inject, Injectable } from '@angular/core';

import { EnvironmentService } from '../environment';

import {
  BrowserStorageConfigToken,
  IBrowserStorageConfig,
} from './providers/browser-storage-config.provider';
import {
  IBrowserStorage,
  BrowserLocalStorageService,
  BrowserSessionStorageService,
} from './services';
import { StorageKeys, StorageTypes } from './types';

@Injectable()
class BrowserStorageService {
  private _storage: IBrowserStorage = new BrowserLocalStorageService();

  private readonly config = inject<IBrowserStorageConfig>(BrowserStorageConfigToken);
  private readonly environmentService = inject(EnvironmentService);

  constructor() {
    this.setStorageType(this.config.type);
  }

  setStorageType(type: StorageTypes): void {
    const typeMapping = {
      [StorageTypes.BrowserLocalStorage]: BrowserLocalStorageService,
      [StorageTypes.BrowserSessionStorage]: BrowserSessionStorageService,
    };

    const service = typeMapping[type];

    if (this._storage instanceof service) {
      return;
    }

    this._storage = new service();
  }

  get(key: StorageKeys): ReturnType<IBrowserStorage['get']> {
    return this._storage.get(key);
  }

  set(key: StorageKeys, value: any): ReturnType<IBrowserStorage['set']> {
    this._storage.set(key, value);
  }

  remove(key: StorageKeys): ReturnType<IBrowserStorage['remove']> {
    this._storage.remove(key);
  }

  clear(): ReturnType<IBrowserStorage['clear']> {
    this._storage.clear();
  }

  getAccessToken(): string | null {
    return this._storage.getAccessToken({
      useLocalSSO: this.environmentService.useLocalSSO,
      sso: {
        issuer: this.environmentService.ssoAuthority,
        clientId: this.environmentService.ssoClientId,
      },
    });
  }

  getSamUserId(): string | null {
    return this._storage.getSamUserId({
      sso: {
        issuer: this.environmentService.ssoAuthority,
        clientId: this.environmentService.ssoClientId,
      },
    });
  }
}

export { BrowserStorageService };
