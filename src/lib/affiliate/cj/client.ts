// Minimal CJ GraphQL client: one request at a time (CJ answers 403 to parallel requests), exponential backoff,
// hard stop on authentication errors and HTTP 429, daily request budget enforced by the caller-supplied guard.
import { CjAuthError, CjBudgetError, CjRateLimitError } from './types';
import { CjResponseSchema } from './validation';

export const CJ_ENDPOINT = 'https://ads.api.cj.com/query';

export interface CjClientOptions {
  token: string;
  /** Called before every request; must throw CjBudgetError when the daily budget is spent. */
  spend: () => void;
  fetchImpl?: typeof fetch;
  minIntervalMs?: number;
  maxRetries?: number;
  log?: (msg: string) => void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class CjClient {
  private last = 0;
  constructor(private o: CjClientOptions) {
    if (!o.token) throw new CjAuthError('CJ token missing');
  }

  async query(gql: string): Promise<{ totalCount: number; resultList: unknown[] }> {
    const f = this.o.fetchImpl ?? fetch;
    const retries = this.o.maxRetries ?? 4;
    for (let attempt = 0; ; attempt++) {
      const wait = (this.o.minIntervalMs ?? 450) - (Date.now() - this.last);
      if (wait > 0) await sleep(wait);
      this.o.spend(); // budget check BEFORE the request is sent
      this.last = Date.now();
      let res: Response;
      try {
        res = await f(CJ_ENDPOINT, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.o.token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: gql }),
          signal: AbortSignal.timeout(60_000),
        });
      } catch (e) {
        if (attempt >= retries) throw e;
        await sleep(2 ** attempt * 2000);
        continue;
      }
      if (res.status === 401) throw new CjAuthError('CJ 401 Unauthorized');
      if (res.status === 429) throw new CjRateLimitError('CJ 429 Too Many Requests');
      if (res.status === 403) {
        // CJ returns 403 both for bad tokens and for bursts; retry twice with a long pause, then treat as auth failure.
        if (attempt >= 2) throw new CjAuthError('CJ 403 Forbidden (repeated)');
        await sleep(30_000 * (attempt + 1));
        continue;
      }
      if (res.status >= 500) {
        if (attempt >= retries) throw new Error(`CJ HTTP ${res.status}`);
        await sleep(2 ** attempt * 3000);
        continue;
      }
      if (!res.ok) throw new Error(`CJ HTTP ${res.status}`);
      const parsed = CjResponseSchema.safeParse(await res.json());
      if (!parsed.success) throw new Error('CJ response failed validation');
      if (parsed.data.errors?.length) throw new Error(`CJ GraphQL error: ${parsed.data.errors[0]!.message.slice(0, 200)}`);
      const sp = parsed.data.data?.shoppingProducts;
      if (!sp) throw new Error('CJ response without shoppingProducts');
      return sp;
    }
  }
}

export { CjAuthError, CjBudgetError, CjRateLimitError };
