'use client';

import { RichTextLinkAddressPanel } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/address-panel/rich-text-link-address-panel';
import { RichTextLinkPagePanel } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/page-panel/rich-text-link-page-panel';
import { RichTextLinkSavedPanel } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/saved-panel/rich-text-link-saved-panel';
import type { useLinkDialogForm } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/use-link-dialog-form';
import { RICH_TEXT_LINK_TARGET } from '@platform/constants/rich-text-link';

export type TRichTextLinkPanelProps = {
  tenantId: string;
  form: ReturnType<typeof useLinkDialogForm>;
};

export const RichTextLinkPanel = ({
  tenantId,
  form: { target, page, saved, address },
}: TRichTextLinkPanelProps) => {
  switch (target) {
    case RICH_TEXT_LINK_TARGET.PAGE:
      return (
        <RichTextLinkPagePanel pageId={page.pageId} onChoose={page.setPageId} />
      );
    case RICH_TEXT_LINK_TARGET.SAVED:
      return (
        <RichTextLinkSavedPanel
          tenantId={tenantId}
          link={saved.savedLink}
          onChoose={saved.setSavedLink}
        />
      );
    default:
      return <RichTextLinkAddressPanel address={address} />;
  }
};
