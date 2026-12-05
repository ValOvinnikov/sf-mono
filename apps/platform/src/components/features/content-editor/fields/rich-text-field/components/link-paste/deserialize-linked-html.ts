import { PORTABLE_TEXT_EVENT } from '@platform/constants/portable-text';
import { WEB_ADDRESS_LINK_DEFINITION } from '@platform/utils/portable-text-schema/portable-text-schema';
import type { EditorSnapshot, PortableTextBlock } from '@portabletext/editor';
import { MEDIA_TYPE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

// @portabletext/html keeps an <a> as an annotation only when the schema names one `link`, and otherwise appends its href to the text.
export const deserializeLinkedHtml = (
  snapshot: EditorSnapshot,
  html: string,
): TMaybeUndefined<PortableTextBlock[]> => {
  const { context } = snapshot;
  const converter = context.converters.find(
    ({ mimeType }) => mimeType === MEDIA_TYPE.HTML,
  );
  const result = converter?.deserialize({
    snapshot: {
      ...snapshot,
      context: {
        ...context,
        schema: {
          ...context.schema,
          annotations: [
            ...context.schema.annotations,
            WEB_ADDRESS_LINK_DEFINITION,
          ],
        },
      },
    },
    event: { type: 'deserialize', data: html },
  });

  return result?.type === PORTABLE_TEXT_EVENT.DESERIALIZATION_SUCCESS
    ? result.data
    : undefined;
};
