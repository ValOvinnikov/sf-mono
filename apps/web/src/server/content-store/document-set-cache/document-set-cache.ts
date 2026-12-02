import type { TMaybeUndefined } from '@shinefold/config';
import type { TStoreRows } from '@shinefold/service';
import { isUndefined } from '@shinefold/utils/primitives';

type TDocumentSet = {
  contentVersion: number;
  rows: Promise<TStoreRows>;
  bytes: TMaybeUndefined<number>;
};

type TLoadRows = () => Promise<TStoreRows>;

const measureBytes = (rows: TStoreRows): number =>
  Buffer.byteLength(JSON.stringify(rows));

/** Holds one document set per tenant at its latest content version, dropping the least recently used once the settled sets exceed `maxBytes`. */
export const createDocumentSetCache = (maxBytes: number) => {
  const sets = new Map<string, TDocumentSet>();
  let totalBytes = 0;

  const remove = (tenantId: string): void => {
    const set = sets.get(tenantId);
    if (!set) return;
    sets.delete(tenantId);
    totalBytes -= set.bytes ?? 0;
  };

  const trim = (): void => {
    for (const [tenantId, { bytes }] of sets) {
      if (totalBytes <= maxBytes) return;
      if (!isUndefined(bytes)) remove(tenantId);
    }
  };

  const hold = (tenantId: string, set: TDocumentSet): void => {
    remove(tenantId);
    sets.set(tenantId, set);
    set.rows.then(
      (rows) => {
        if (sets.get(tenantId) !== set) return;
        const bytes = measureBytes(rows);
        if (bytes > maxBytes) {
          sets.delete(tenantId);
          return;
        }
        set.bytes = bytes;
        totalBytes += bytes;
        trim();
      },
      () => {
        if (sets.get(tenantId) === set) sets.delete(tenantId);
      },
    );
  };

  return (
    tenantId: string,
    contentVersion: number,
    loadRows: TLoadRows,
  ): Promise<TStoreRows> => {
    const held = sets.get(tenantId);

    if (held?.contentVersion === contentVersion) {
      sets.delete(tenantId);
      sets.set(tenantId, held);
      return held.rows;
    }
    if (held && held.contentVersion > contentVersion) return loadRows();

    const set: TDocumentSet = {
      contentVersion,
      rows: loadRows(),
      bytes: undefined,
    };
    hold(tenantId, set);
    return set.rows;
  };
};
