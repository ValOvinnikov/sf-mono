import { referenceCandidateOptionVariants } from '@platform/components/features/content-editor/fields/reference-candidate-option';
import { RichTextLinkAddress } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-address/rich-text-link-address';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { richTextLinkResultOptionVariants } from './rich-text-link-result-option-variants';

export type TRichTextLinkResultOptionProps = {
  title: string;
  address: TMaybeUndefined<string>;
  kind: string;
};

export const RichTextLinkResultOption = ({
  title,
  address,
  kind,
}: TRichTextLinkResultOptionProps) => {
  const { root, title: titleText } = referenceCandidateOptionVariants();
  const { details, kind: kindText } = richTextLinkResultOptionVariants();

  return (
    <span className={root()}>
      <span className={titleText()}>{title}</span>
      <span className={details()}>
        {address && <RichTextLinkAddress address={address} />}
        <span className={kindText()}>{kind}</span>
      </span>
    </span>
  );
};
