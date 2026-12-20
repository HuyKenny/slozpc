import { recommend, type Request, type Cand } from '@/lib/recommendation';
self.onmessage = ({ data }: MessageEvent<{ request: Request; pool: Cand[] }>) => {
  self.postMessage(recommend(data.request, data.pool));
};
