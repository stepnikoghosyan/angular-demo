import { HttpClient, HttpContext, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';

import { defaultIfEmpty, forkJoin, map, Observable, of, switchMap } from 'rxjs';

import { composeUrl } from '@common/compose-url.util';
import { EnvironmentService } from '@common/environment.service';

import { ApiGetAllResponse } from './models/get-all-response.model';
import { ApiPaginationResponse } from './models/pagination-response.model';
import { SearchPayloadDto } from './models/search-payload.model';
import { anyToHttpParams } from './utils/any-to-http-params.util';

// TODO: add 404 case handling in get requests to cover case when API sends null instead of 404
export abstract class BaseHttpService<Model = any> {
  protected readonly BASE_API_ENDPOINT: string = inject(EnvironmentService).apiUrl;
  protected readonly MAX_PAGINATION_LIMIT = 50;

  protected constructor(
    protected readonly http: HttpClient,
    protected readonly ENDPOINT?: string
  ) {}

  public get<T = Model>(input?: {
    params?: { [key: string]: any };
    overrideEndpoint?: string;
    context?: HttpContext;
  }): Observable<T> {
    return this.http.get<T>(this.composeEndpoint(input?.overrideEndpoint || this.ENDPOINT), {
      params: anyToHttpParams(input?.params),
      context: input?.context,
    });
  }

  public getById<T = Model>(input: {
    id: number | string;
    overrideEndpoint?: string;
    params?: { [key: string]: any };
  }): Observable<T> {
    return this.http
      .get<T>(this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT, input.id), {
        params: anyToHttpParams(input.params),
      })
      .pipe(
        map((response) => {
          if (response == null) {
            throw new HttpErrorResponse({
              status: HttpStatusCode.NotFound,
              error: {
                Errors: [{ ErrorMessage: 'Not Found' }],
              },
            });
          }

          return response;
        })
      );
  }

  public searchAllEntities<T = unknown>(input: {
    payload: SearchPayloadDto<T>;
    params?: { [key: string]: any };
    overrideEndpoint?: string;
  }): Observable<ApiPaginationResponse<Model>> {
    return this.searchEntitiesByPagination<T>({
      ...input,
      payload: {
        ...input.payload,
        paginationRequest: {
          ...input.payload.paginationRequest,
          limit: this.MAX_PAGINATION_LIMIT,
          offset: 0,
        },
      },
    }).pipe(
      switchMap((firstPageResponse) => {
        if (
          !firstPageResponse.totalItemsCount ||
          this.MAX_PAGINATION_LIMIT >= firstPageResponse.totalItemsCount
        ) {
          return of(firstPageResponse);
        }

        const totalPossibleOffset =
          Math.ceil(firstPageResponse.totalItemsCount / this.MAX_PAGINATION_LIMIT) *
          this.MAX_PAGINATION_LIMIT;

        const reqs: Array<Observable<ApiPaginationResponse<Model>>> = [];

        for (
          let offset = this.MAX_PAGINATION_LIMIT;
          offset <= totalPossibleOffset - this.MAX_PAGINATION_LIMIT;
          offset += this.MAX_PAGINATION_LIMIT
        ) {
          reqs.push(
            this.searchEntitiesByPagination<T>({
              ...input,
              payload: {
                ...input.payload,
                paginationRequest: {
                  limit: this.MAX_PAGINATION_LIMIT,
                  offset,
                },
              },
            })
          );
        }

        return forkJoin(reqs).pipe(
          defaultIfEmpty([] as Array<ApiPaginationResponse<Model>>),
          map((responses) => {
            const items = responses.reduce(
              (totalItems, _response) => {
                totalItems.push(..._response.items);
                return totalItems;
              },
              [...firstPageResponse.items]
            );

            return {
              items: items.slice(0, items.length),
              totalItemsCount: firstPageResponse.totalItemsCount,
            };
          })
        );
      })
    );
  }

  public searchEntitiesByPagination<T = unknown>(input: {
    payload: SearchPayloadDto<T>;
    params?: { [key: string]: any };
    overrideEndpoint?: string;
  }): Observable<ApiPaginationResponse<Model>> {
    return this.http.post<ApiPaginationResponse<Model>>(
      this.composeEndpoint(input?.overrideEndpoint || this.ENDPOINT),
      input?.payload || {},
      { params: anyToHttpParams(input?.params) }
    );
  }

  public getAll(input?: {
    params?: { [key: string]: any };
    overrideEndpoint?: string;
  }): Observable<ApiGetAllResponse<Model>> {
    return this.http.get<any>(this.composeEndpoint(input?.overrideEndpoint || this.ENDPOINT), {
      params: anyToHttpParams(input?.params),
    });
  }

  public post<PayloadType = unknown, ResponseType = void>(input: {
    payload: PayloadType;
    overrideEndpoint?: string;
    params?: { [key: string]: any };
  }): Observable<ResponseType> {
    return this.http.post<ResponseType>(
      this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT),
      input.payload || {},
      { params: anyToHttpParams(input?.params) }
    );
  }

  public put<PayloadType = unknown, ResponseType = void>(input: {
    id?: number | string;
    payload?: PayloadType;
    overrideEndpoint?: string;
  }): Observable<ResponseType> {
    return this.http.put<ResponseType>(
      input.id
        ? this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT, input.id)
        : this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT),
      input.payload
    );
  }

  public deleteById<ResponseType = void>(input: {
    id: number | string;
    overrideEndpoint?: string;
    params?: { [key: string]: any };
  }): Observable<ResponseType> {
    return this.http.delete<ResponseType>(
      this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT, input.id),
      { params: anyToHttpParams(input?.params) }
    );
  }

  public delete<ResponseType = void>(input: {
    overrideEndpoint?: string;
  }): Observable<ResponseType> {
    return this.http.delete<ResponseType>(
      this.composeEndpoint(input.overrideEndpoint || this.ENDPOINT)
    );
  }

  private composeEndpoint(...urlParts: Array<string | number | null | undefined>): string {
    return composeUrl(this.BASE_API_ENDPOINT, ...urlParts);
  }
}
