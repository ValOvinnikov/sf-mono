import { WEB_ADDRESS_LINK_DEFINITION } from '@platform/utils/portable-text-schema/portable-text-schema';
import type {
  EditorSnapshot,
  PortableTextBlock,
  PortableTextObject,
} from '@portabletext/editor';
import { isSpan, isTextBlock } from '@portabletext/editor/utils';
import {
  MEDIA_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { linkReferenceField } from '@shinefold/config/content-model/fields';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isOneOf, isString } from '@shinefold/utils/primitives';
import { unique } from 'remeda';

const WEB_PROTOCOLS = ['http:', 'https:'];

const isPastedLink = (markDef: PortableTextObject) =>
  markDef._type === WEB_ADDRESS_LINK_DEFINITION.name;

const webAddressOf = ({ href }: PortableTextObject) =>
  isString(href) &&
  URL.canParse(href) &&
  isOneOf(WEB_PROTOCOLS, new URL(href).protocol)
    ? href
    : undefined;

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

  return result?.type === 'deserialization.success' ? result.data : undefined;
};

const pastedLinksOf = (
  snapshot: EditorSnapshot,
  blocks: readonly PortableTextBlock[],
) =>
  blocks.flatMap((block) =>
    isTextBlock(snapshot.context, block)
      ? (block.markDefs ?? []).filter(isPastedLink)
      : [],
  );

export const hasPastedLinks = (
  snapshot: EditorSnapshot,
  blocks: readonly PortableTextBlock[],
) => hasLength(pastedLinksOf(snapshot, blocks));

export const webAddressesOf = (
  snapshot: EditorSnapshot,
  blocks: readonly PortableTextBlock[],
): string[] =>
  unique(
    pastedLinksOf(snapshot, blocks).flatMap((markDef) => {
      const address = webAddressOf(markDef);

      return address ? [address] : [];
    }),
  );

const toLinkRef = (
  markDef: PortableTextObject,
  linkIds: Readonly<Record<string, string>>,
): TMaybeUndefined<PortableTextObject> => {
  const address = webAddressOf(markDef);
  const linkId = address && linkIds[address];

  return linkId
    ? {
        _key: markDef._key,
        _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        [linkReferenceField().name]: reference(linkId),
      }
    : undefined;
};

export const toLinkedBlocks = (
  snapshot: EditorSnapshot,
  blocks: readonly PortableTextBlock[],
  linkIds: Readonly<Record<string, string>>,
): PortableTextBlock[] =>
  blocks.map((block) => {
    const { context } = snapshot;
    if (!isTextBlock(context, block)) return block;

    const markDefs = block.markDefs ?? [];
    const droppedKeys = markDefs
      .filter(
        (markDef) => isPastedLink(markDef) && !toLinkRef(markDef, linkIds),
      )
      .map(({ _key }) => _key);

    return {
      ...block,
      markDefs: markDefs.flatMap((markDef) => {
        if (!isPastedLink(markDef)) return [markDef];
        const linkRef = toLinkRef(markDef, linkIds);

        return linkRef ? [linkRef] : [];
      }),
      children: block.children.map((child) =>
        isSpan(context, child)
          ? {
              ...child,
              marks: child.marks?.filter((mark) => !droppedKeys.includes(mark)),
            }
          : child,
      ),
    };
  });
