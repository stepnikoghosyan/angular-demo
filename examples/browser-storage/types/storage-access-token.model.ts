interface IStorageAccessTokenGetter {
  getAccessToken(params: {
    useLocalSSO: boolean;
    sso: { issuer: string; clientId: string };
  }): string | null;
}

export type { IStorageAccessTokenGetter };
