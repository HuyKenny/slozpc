// Private by default. Sharing or publishing requires a separate action.
import { atom } from 'nanostores';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';

export interface SavedBuild {
  id: string;
  name: string;
  items: ShareItem[];
  updated: string;
  /** the visitor's budget in Kč (optional, local only) */
  budget?: number;
  request?: import('@/lib/recommendation').Request;
}
interface Store {
  v: 1;
  current: string;
  builds: Record<string, SavedBuild>;
}

const KEY = 'slozpc:builds:v1';
const newId = () => Math.random().toString(36).slice(2, 10);

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Store;
      if (s?.v === 1 && s.builds && typeof s.current === 'string') {
        // Re-validate everything read back: localStorage is user-editable.
        for (const b of Object.values(s.builds)) {
          b.items = decodeBuild(encodeBuild(Array.isArray(b.items) ? b.items : []));
          if (!(typeof b.budget === 'number' && b.budget >= 1000 && b.budget <= 1_000_000)) delete b.budget;
        }
        if (s.builds[s.current]) return s;
      }
    }
  } catch {
    /* storage blocked or corrupted: start fresh */
  }
  const id = newId();
  return { v: 1, current: id, builds: { [id]: { id, name: 'Moje sestava', items: [], updated: new Date().toISOString() } } };
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: the build still works for this page view */
  }
}

export const $store = atom<Store | null>(null);

export function initStore(): Store {
  const s = $store.get() ?? read();
  $store.set(s);
  return s;
}

const mutate = (fn: (s: Store) => void) => {
  const s = structuredClone(initStore());
  fn(s);
  const b = s.builds[s.current];
  if (b) b.updated = new Date().toISOString();
  write(s);
  $store.set(s);
};

export const currentBuild = (): SavedBuild => {
  const s = initStore();
  return s.builds[s.current]!;
};
export const setItems = (items: ShareItem[]) => mutate((s) => void (s.builds[s.current]!.items = decodeBuild(encodeBuild(items))));
/** Budget in Kč; null removes it. */
export const setBudget = (kc: number | null) =>
  mutate((s) => {
    const b = s.builds[s.current]!;
    if (kc != null && Number.isFinite(kc) && kc >= 1000 && kc <= 1_000_000) b.budget = Math.round(kc);
    else delete b.budget;
  });
export const renameBuild = (name: string) => mutate((s) => void (s.builds[s.current]!.name = name.slice(0, 60) || 'Moje sestava'));
export const selectBuild = (id: string) => mutate((s) => void (s.builds[id] && (s.current = id)));
export const deleteBuild = (id: string) =>
  mutate((s) => {
    delete s.builds[id];
    if (!s.builds[s.current]) {
      const first = Object.keys(s.builds)[0];
      if (first) s.current = first;
      else {
        const nid = newId();
        s.builds[nid] = { id: nid, name: 'Moje sestava', items: [], updated: new Date().toISOString() };
        s.current = nid;
      }
    }
  });
export const newBuild = (items: ShareItem[] = [], name = 'Nová sestava', request?: SavedBuild['request']) =>
  mutate((s) => {
    const id = newId();
    s.builds[id] = { id, name, request, budget: request ? request.budget / 100 : undefined, items: decodeBuild(encodeBuild(items)), updated: new Date().toISOString() };
    s.current = id;
  });
export const duplicateBuild = () => {
  const b = currentBuild();
  newBuild(b.items, `${b.name} (kopie)`.slice(0, 60));
};

/** Used by "Přidat do sestavy" buttons outside the configurator. */
export function addToCurrent(item: ShareItem, multi: boolean) {
  const b = currentBuild();
  const rest = multi ? b.items.filter((x) => !(x.slot === item.slot && x.id === item.id)) : b.items.filter((x) => x.slot !== item.slot);
  setItems([...rest, item]);
}
