import type {
  TPageTree,
  TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import { sumBy } from 'remeda';

const countRows = (rows: TPageTreeRow[]): number =>
  sumBy(rows, ({ children }) => 1 + countRows(children));

export const countPageTreeRows = ({ site, added, legal }: TPageTree): number =>
  sumBy([site, added, legal], countRows);
