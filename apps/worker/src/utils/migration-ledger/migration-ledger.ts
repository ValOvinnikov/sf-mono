import {
  STUDIO_MIGRATION_IDS,
  type MigrationState,
  type TStarterDocument,
} from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';

export type TMigrationLedger = TStarterDocument<MigrationState, 'applied'>;

type TLedgerEntry = TMigrationLedger['applied'][number];

export const MIGRATION_LEDGER_ID = 'migrationState';

// Not a Studio migration: the runner ignores ids it has no migration folder for.
export const GROWTH_LAYER_LEDGER_ENTRY_ID = 'growth-layer';

export function buildLedgerEntry(id: string, runAt: string): TLedgerEntry {
  return { _key: id, _type: 'appliedMigration', id, runAt };
}

export function buildMigrationLedger(
  applied: TLedgerEntry[],
): TMigrationLedger {
  return { _id: MIGRATION_LEDGER_ID, _type: 'migrationState', applied };
}

// Seeded content is already at the current schema, so every migration is recorded as applied rather than left for a later run to replay.
export function buildAppliedMigrationLedger(runAt: string): TMigrationLedger {
  return buildMigrationLedger(
    STUDIO_MIGRATION_IDS.map((id) => buildLedgerEntry(id, runAt)),
  );
}

export function isMigrationLedger(
  document: TContentDocument,
): document is TContentDocument & TMigrationLedger {
  return document._type === 'migrationState';
}
