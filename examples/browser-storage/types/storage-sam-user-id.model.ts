interface IStorageSamUserIdGetter {
  getSamUserId(params: { sso: { issuer: string; clientId: string } }): string | null;
}

export type { IStorageSamUserIdGetter };
