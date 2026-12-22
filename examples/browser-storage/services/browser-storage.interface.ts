import { IStorageAccessTokenGetter, IStorageSamUserIdGetter, StorageTypes } from '../types';

/** Declaration of browser storage management service */
interface IBrowserStorage extends IStorageAccessTokenGetter, IStorageSamUserIdGetter {
  /** Type of the browser storage */
  readonly type: StorageTypes;
  /**
   * Gets the value from browser storage
   * * If value is JSON (stringified object) - returns parsed object
   * * If value is simple string or invalid JSON - returns string
   */
  get(key: string): string | null;
  /**
   * Saves a new value to the browser storage
   * * If value is simple string - saves to storage
   * * If value is NOT simple string - stringifies and saves to storage
   */
  set(key: string, value: any): void;
  /** Removes the value from local storage */
  remove(key: string): void;
  /** Clears all values from the local storage */
  clear(): void;
}

export type { IBrowserStorage };
