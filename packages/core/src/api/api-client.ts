import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** A non-2xx response. The message includes the start of the body, to see why the server refused. */
export class ApiError extends Error {
  constructor(
    readonly method: HttpMethod,
    readonly url: string,
    readonly status: number,
    readonly responseBody: string,
  ) {
    super(`${method} ${url} -> ${String(status)}\n${responseBody.slice(0, 500)}`);
    this.name = 'ApiError';
  }
}

export interface ApiClientOptions {
  /** Sent as `Authorization: Bearer <token>` */
  token?: string;
  /** Retries of a GET that got a 5xx. Default: 2. Other methods never retry, to avoid duplicate data. */
  getRetries?: number;
  /** Delay before the first retry; doubles with each attempt. Default: 200 */
  retryDelayMs?: number;
}

/**
 * Base class for a project's API client: subclass it and add one method per endpoint.
 * Every response is parsed with a Zod schema, so a wrong shape fails the test.
 *
 * ```ts
 * class ClaimsApi extends ApiClient {
 *   getClaim(id: string) { return this.get(`/api/claims/${id}`, ClaimSchema); }
 * }
 * ```
 */
export class ApiClient {
  constructor(
    protected readonly request: APIRequestContext,
    private readonly options: ApiClientOptions = {},
  ) {}

  protected async send<Schema extends z.ZodType>(
    method: HttpMethod,
    url: string,
    schema: Schema,
    requestBody?: unknown,
  ): Promise<z.infer<Schema>> {
    const maxRetries = method === 'GET' ? (this.options.getRetries ?? 2) : 0;
    const retryDelayMs = this.options.retryDelayMs ?? 200;
    const headers = this.options.token === undefined ? undefined : { Authorization: `Bearer ${this.options.token}` };

    for (let attempt = 0; ; attempt++) {
      const response = await this.request.fetch(url, { method, data: requestBody, headers });

      const isServerError = response.status() >= 500;
      if (isServerError && attempt < maxRetries) {
        const delayMs = retryDelayMs * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      if (!response.ok()) {
        throw new ApiError(method, url, response.status(), await response.text());
      }

      // 204 No Content: an empty body is parsed as undefined, so the schema must be z.undefined()
      const responseText = await response.text();
      const responseJson: unknown = responseText === '' ? undefined : JSON.parse(responseText);
      return schema.parse(responseJson);
    }
  }

  protected get<Schema extends z.ZodType>(url: string, schema: Schema): Promise<z.infer<Schema>> {
    return this.send('GET', url, schema);
  }

  protected post<Schema extends z.ZodType>(url: string, requestBody: unknown, schema: Schema): Promise<z.infer<Schema>> {
    return this.send('POST', url, schema, requestBody);
  }

  protected put<Schema extends z.ZodType>(url: string, requestBody: unknown, schema: Schema): Promise<z.infer<Schema>> {
    return this.send('PUT', url, schema, requestBody);
  }

  protected patch<Schema extends z.ZodType>(url: string, requestBody: unknown, schema: Schema): Promise<z.infer<Schema>> {
    return this.send('PATCH', url, schema, requestBody);
  }

  protected delete<Schema extends z.ZodType>(url: string, schema: Schema): Promise<z.infer<Schema>> {
    return this.send('DELETE', url, schema);
  }
}
