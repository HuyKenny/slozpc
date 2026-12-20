import { recommend, type Request, type Cand, type Result } from '@/lib/recommendation';

// Keep scrolling and controls responsive during a search through the full catalog.
export async function proposeBuild(request: Request, pool: Cand[]): Promise<Result> {
  let worker: Worker | undefined;
  try {
    worker = new Worker(new URL('./compute.ts', import.meta.url), { type: 'module' });
    return await new Promise<Result>((resolve, reject) => {
      worker!.onmessage = (e) => resolve(e.data);
      worker!.onerror = reject;
      worker!.postMessage({ request, pool });
    });
  } catch {
    return recommend(request, pool);
  } finally {
    worker?.terminate();
  }
}
