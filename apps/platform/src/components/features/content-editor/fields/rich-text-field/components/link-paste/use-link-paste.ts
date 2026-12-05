'use client';

import { linkSummary } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/link-summary';
import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import { PORTABLE_TEXT_EVENT } from '@platform/constants/portable-text';
import { useToast } from '@platform/context/toast-provider';
import { savePastedRichTextLinksAction } from '@platform/server/content/save-pasted-rich-text-links-action';
import { useEditor } from '@portabletext/editor';
import { defineBehavior, effect, raise } from '@portabletext/editor/behaviors';
import { isOutcomeSuccess } from '@shinefold/config';
import { LINK_TYPE, MEDIA_TYPE } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent } from 'react';
import { entries } from 'remeda';

import { deserializeLinkedHtml } from './deserialize-linked-html';
import {
  hasPastedLinks,
  toLinkedBlocks,
  webAddressesOf,
} from './pasted-link-blocks';

export const useLinkPaste = () => {
  const editor = useEditor();
  const t = useTranslations('contentEditor.richText.link');
  const toast = useToast();
  const { tenantId, rememberLink } = useRichTextLinks();

  const saveAddresses = useEffectEvent(
    async (urls: string[]): Promise<Record<string, string>> => {
      const result = await savePastedRichTextLinksAction({
        tenantId,
        urls,
      }).catch(() => undefined);

      if (!result || !isOutcomeSuccess(result)) {
        toast.error({ message: t('saveFailed') });
        return {};
      }
      for (const [url, linkId] of entries(result.linkIds)) {
        rememberLink(
          linkSummary(linkId, { linkType: LINK_TYPE.EXTERNAL, url }),
        );
      }
      return result.linkIds;
    },
  );

  useEffect(
    () =>
      editor.registerBehavior({
        behavior: defineBehavior({
          on: 'deserialize.data',
          guard: ({ snapshot, event }) => {
            if (event.mimeType !== MEDIA_TYPE.HTML) return false;
            const blocks = deserializeLinkedHtml(snapshot, event.data);

            return blocks && hasPastedLinks(snapshot, blocks)
              ? { blocks, addresses: webAddressesOf(snapshot, blocks) }
              : false;
          },
          actions: [
            ({ snapshot, event }, { blocks, addresses }) => {
              const pasted = (linkIds: Record<string, string>) => ({
                type: PORTABLE_TEXT_EVENT.DESERIALIZATION_SUCCESS,
                mimeType: event.mimeType,
                data: toLinkedBlocks(snapshot, blocks, linkIds),
                originEvent: event.originEvent,
              });

              return hasLength(addresses)
                ? [
                    effect(({ send }) => {
                      void saveAddresses(addresses).then((linkIds) =>
                        send(pasted(linkIds)),
                      );
                    }),
                  ]
                : [raise(pasted({}))];
            },
          ],
        }),
      }),
    [editor],
  );
};
