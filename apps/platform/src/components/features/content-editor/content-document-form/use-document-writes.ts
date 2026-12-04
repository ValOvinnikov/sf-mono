import type { TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import { writeContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import type { TContentDocument } from '@shinefold/config/types';
import { useState } from 'react';

const withValueAt = (
  current: TContentDocument,
  steps: readonly TContentValueStep[],
  value: unknown,
): TContentDocument => ({
  ...writeContentValueAt(current, steps, value),
  _id: current._id,
  _type: current._type,
});

export const useDocumentWrites = (initialDocument: TContentDocument) => {
  const [document, setDocument] = useState(initialDocument);

  return {
    document,
    write: (steps: readonly TContentValueStep[], value: unknown) =>
      setDocument((current) => withValueAt(current, steps, value)),
    writeNow: (steps: readonly TContentValueStep[], value: unknown) => {
      const next = withValueAt(document, steps, value);
      setDocument(next);
      return next;
    },
  };
};
