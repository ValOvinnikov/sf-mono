import type {
  TPageTree,
  TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import { sumBy, values } from 'remeda';

const countRows = (rows: TPageTreeRow[]): number =>
  sumBy(rows, ({ children }) => 1 + countRows(children));

export const countPageTreeRows = (tree: TPageTree): number =>
  sumBy(values(tree), countRows);
