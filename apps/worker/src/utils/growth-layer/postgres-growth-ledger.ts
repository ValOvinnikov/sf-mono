import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';
import {
  buildLedgerEntry,
  buildMigrationLedger,
  GROWTH_LAYER_LEDGER_ENTRY_ID,
  isMigrationLedger,
} from '@worker/utils/migration-ledger/migration-ledger';
import type { TApplyPostgresGrowthLayerDeps } from '@worker/utils/step-deps/step-deps';

type TStoredLedger = TMaybeUndefined<TContentDocumentEntry>;

export function isGrowthLayerRecorded(ledger: TStoredLedger): boolean {
  return (
    !isUndefined(ledger) &&
    isMigrationLedger(ledger.document) &&
    ledger.document.applied.some(
      ({ id }) => id === GROWTH_LAYER_LEDGER_ENTRY_ID,
    )
  );
}

export async function recordGrowthLayer(
  tenantId: string,
  ledger: TStoredLedger,
  deps: TApplyPostgresGrowthLayerDeps,
): Promise<void> {
  const entry = buildLedgerEntry(
    GROWTH_LAYER_LEDGER_ENTRY_ID,
    new Date().toISOString(),
  );
  const isRecorded =
    ledger && isMigrationLedger(ledger.document)
      ? await deps.replaceDocumentAtRevision(
          tenantId,
          { ...ledger.document, applied: [...ledger.document.applied, entry] },
          ledger.revision,
        )
      : await deps.createDocumentIfMissing(
          tenantId,
          buildMigrationLedger([entry]),
        );
  if (!isRecorded) {
    throw new Error('The migration ledger changed after it was read.');
  }
}
