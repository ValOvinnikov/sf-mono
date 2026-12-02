'use client';

import { Combobox } from '@base-ui/react/combobox';
import { ReferenceCandidateOption } from '@platform/components/features/content-editor/fields/reference-candidate-option';
import { Spinner } from '@platform/components/shared/spinner';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { useTranslations } from 'next-intl';

import { referenceCandidatePopupVariants } from './reference-candidate-popup-variants';

export type TReferenceCandidatePopupProps = {
  isLoading: boolean;
  emptyMessage: string;
};

export const ReferenceCandidatePopup = ({
  isLoading,
  emptyMessage,
}: TReferenceCandidatePopupProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { positioner, popup, status, empty, item } =
    referenceCandidatePopupVariants();

  return (
    <Combobox.Portal>
      <Combobox.Positioner sideOffset={4} className={positioner()}>
        <Combobox.Popup className={popup()}>
          {isLoading ? (
            <Spinner
              label={t('loading')}
              hasLabel={true}
              className={status()}
            />
          ) : (
            <Combobox.Empty className={empty()}>{emptyMessage}</Combobox.Empty>
          )}
          <Combobox.List>
            {(candidate: TReferenceCandidate) => (
              <Combobox.Item
                key={candidate.id}
                value={candidate}
                className={item()}
              >
                <ReferenceCandidateOption candidate={candidate} />
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
};
