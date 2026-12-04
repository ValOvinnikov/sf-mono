import { RICH_TEXT_LINK_ADDRESS_TAIL_LENGTH } from '@platform/constants/rich-text-link';

import { richTextLinkCardAddressVariants } from './rich-text-link-card-address-variants';

type TRichTextLinkCardAddressProps = {
  address: string;
};

export const RichTextLinkCardAddress = ({
  address,
}: TRichTextLinkCardAddressProps) => {
  const { root, head, tail } = richTextLinkCardAddressVariants();
  const tailStart = Math.max(
    0,
    address.length - RICH_TEXT_LINK_ADDRESS_TAIL_LENGTH,
  );

  return (
    <span className={root()} title={address}>
      <span className={head()}>{address.slice(0, tailStart)}</span>
      <span className={tail()}>{address.slice(tailStart)}</span>
    </span>
  );
};
