import { StorageTypes } from '../types';

import { IBrowserStorage } from './browser-storage.interface';

class BrowserLocalStorageService implements IBrowserStorage {
  readonly type = StorageTypes.BrowserLocalStorage;

  get(key: string): string | null {
    const jsonOrStrData = localStorage.getItem(key);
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

    localStorage.setItem(key, stringifiedData);
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    localStorage.clear();
  }

  /** localStorage is not used for SSO */
  getAccessToken(): string | null {
    throw new Error('Not supported');
  }

  getSamUserId(): string | null {
    throw new Error('Not supported');
  }
}

export { BrowserLocalStorageService };
