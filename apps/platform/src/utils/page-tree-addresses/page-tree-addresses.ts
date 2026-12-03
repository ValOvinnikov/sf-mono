import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { mapToObj } from 'remeda';

type TAddressedRow = TPageTreeRow & { address: string };

const hasAddress = (row: TPageTreeRow): row is TAddressedRow =>
  Boolean(row.address);

const flattenRows = (rows: readonly TPageTreeRow[]): TPageTreeRow[] =>
  rows.flatMap((row) => [row, ...flattenRows(row.children)]);

export const pageTreeAddresses = (
  rows: readonly TPageTreeRow[],
): Record<string, string> =>
  mapToObj(flattenRows(rows).filter(hasAddress), ({ id, address }) => [
    id,
    address,
  ]);
