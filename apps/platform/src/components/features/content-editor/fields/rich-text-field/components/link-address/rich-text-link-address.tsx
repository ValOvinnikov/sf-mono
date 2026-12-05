import { RICH_TEXT_LINK_ADDRESS_TAIL_LENGTH } from '@platform/constants/rich-text-link';

import { richTextLinkAddressVariants } from './rich-text-link-address-variants';

type TRichTextLinkAddressProps = {
  address: string;
};

export const RichTextLinkAddress = ({ address }: TRichTextLinkAddressProps) => {
  const { root, head, tail } = richTextLinkAddressVariants();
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
