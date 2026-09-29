// Next.js `next dev` compiles route handlers on demand, one webpack/turbopack
// entry per route. Modules shared between two different routes can end up
// instantiated twice, so a plain module-level `let store = []` is NOT
// reliably shared between e.g. /api/admin/documents/upload and
// /api/admin/documents — mutations made in one route handler's copy are
// invisible to the other. Attaching state to `globalThis` (the same pattern
// Next.js recommends for a singleton Prisma client) survives that
// per-route re-instantiation in dev, and is a harmless no-op in production
// (`next start`), where routes already share one process/module graph.
//
// This only matters for demo-MVP in-memory state; a real deployment persists
// this in the graph database instead (see DATA_STORAGE.md).

const GLOBAL_KEY = "__cyberquant_singletons__";

type SingletonStore = Record<string, unknown>;

function getStore(): SingletonStore {
  const g = globalThis as unknown as Record<string, SingletonStore | undefined>;
  if (!g[GLOBAL_KEY]) g[GLOBAL_KEY] = {};
  return g[GLOBAL_KEY]!;
}

export function getSingleton<T>(key: string, factory: () => T): T {
  const store = getStore();
  if (!(key in store)) {
    store[key] = factory();
  }
  return store[key] as T;
}
