import type { PostgrestError } from "@supabase/supabase-js";

export interface PagedQueryResult<T> {
  data: T[] | null;
  error: PostgrestError | null;
}

/**
 * Fetches all rows from a Supabase PostgREST query transparently, handling Supabase's
 * default 1000-row per-response limit without extra roundtrips when data fits in one page.
 */
export async function fetchAllSupabaseRows<T = Record<string, unknown>>(
  fetchPage: (from: number, to: number) => PromiseLike<PagedQueryResult<T>>,
  pageSize = 1000,
  maxPages = 20
): Promise<PagedQueryResult<T>> {
  const all: T[] = [];
  for (let page = 0; page < maxPages; page++) {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const res = await fetchPage(from, to);
    if (res.error) {
      return { data: null, error: res.error };
    }
    const rows = res.data ?? [];
    all.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
  }
  return { data: all, error: null };
}
