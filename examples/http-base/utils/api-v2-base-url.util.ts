/**
 * Derives the API v2.0 base URL from the app-wide base URL
 * ({@link EnvironmentService.apiUrl}), which is pinned to v1.0. Use this for
 * endpoints that only exist in v2.0 until a shared, app-wide v2 base-URL
 * mechanism exists.
 */
export function toApiV2BaseUrl(apiV1BaseUrl: string): string {
  return apiV1BaseUrl.replace(/\/v1\.0$/, '/v2.0');
}
