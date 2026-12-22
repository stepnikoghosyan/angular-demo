import { User } from 'oidc-client-ts';

import { StorageKeys, StorageTypes } from '../types';

import { IBrowserStorage } from './browser-storage.interface';

class BrowserSessionStorageService implements IBrowserStorage {
  readonly type = StorageTypes.BrowserSessionStorage;

  get(key: string): string | null {
    const jsonOrStrData = sessionStorage.getItem(key);
    if (!jsonOrStrData) {
      return null;
    }

    try {
      return JSON.parse(jsonOrStrData);
    } catch {
      return jsonOrStrData;
    }
  }

  set(key: string, value: any): void {
    let stringifiedData: string = value;

    try {
      if (typeof value !== 'string') {
        stringifiedData = JSON.stringify(value);
      }
    } catch {
      /* empty */
    }

    sessionStorage.setItem(key, stringifiedData);
  }

  remove(key: string): void {
    sessionStorage.removeItem(key);
  }

  clear(): void {
    sessionStorage.clear();
  }

  getAccessToken(params: {
    useLocalSSO: boolean;
    sso: { issuer: string; clientId: string };
  }): string | null {
    let token;

    if (params.useLocalSSO) {
      token = this.get(StorageKeys.ACCESS_TOKEN);
    } else {
      const oidcStorage = sessionStorage.getItem(
        `oidc.user:${params.sso.issuer}:${params.sso.clientId}`
      );
      if (!oidcStorage) {
        return null;
      }

      token = User.fromStorageString(oidcStorage)?.access_token;
    }

    return token;
  }

  getSamUserId(params: { sso: { issuer: string; clientId: string } }): string | null {
    const token = this.getAccessToken({ useLocalSSO: false, sso: params.sso });

    if (!token) {
      return '';
    }

    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload);
      return JSON.parse(decoded).sub || '';
    } catch {
      return '';
    }
  }
}

export { BrowserSessionStorageService };
