import type { Row, Store } from '../../supabase/functions/_shared/api.ts';

export function memoryStore(): Store {
  const rows = new Map<string,Row>();
  return {
    limit:async () => true,
    load:async id => rows.get(id),
    commit:async row => {
      if ((rows.get(row.id)?.revision ?? 0) !== row.revision-1) return false;
      if (rows.size >= 500 && !rows.has(row.id)) rows.delete(rows.keys().next().value!);
      rows.set(row.id,row);
      return true;
    },
  };
}
