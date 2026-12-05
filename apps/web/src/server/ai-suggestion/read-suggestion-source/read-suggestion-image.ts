import {
  type BodyImage,
  type ImageWithAlt,
  PORTABLE_TEXT_BLOCK_TYPE,
  type TMaybeUndefined,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import { isStoredAssetFileUrl } from '@shinefold/db/queries/content-assets/stored-asset-file';
import { isOneOf } from '@shinefold/utils/primitives';
import { CLAUDE_IMAGE_MEDIA_TYPE } from '@web/constants/ai-suggestion';
import type { TStorePost } from '@web/server/ai-suggestion/read-suggestion-source/store-post';
import { bodyToPlainText } from '@web/server/skim/body-to-plain-text/body-to-plain-text';
import { values } from 'remeda';

export type TSuggestionImage = { url: string; surroundingText: string };

type TFoundImage = {
  image: ImageWithAlt | BodyImage;
  surroundingText: string;
};

const CLAUDE_IMAGE_MEDIA_TYPES = values(CLAUDE_IMAGE_MEDIA_TYPE);

const findImage = (
  { title, headingBlock, heroImage, content = [] }: TStorePost,
  imageKey: TMaybeUndefined<string>,
): TMaybeUndefined<TFoundImage> => {
  if (!imageKey) {
    return (
      heroImage && {
        image: heroImage,
        surroundingText: [title, headingBlock?.supportingText]
          .filter(Boolean)
          .join('\n\n'),
      }
    );
  }

  const index = content.findIndex((block) => block._key === imageKey);
  const block = content[index];
  if (block?._type !== PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE) return undefined;

  return {
    image: block,
    surroundingText: bodyToPlainText(
      content.slice(Math.max(index - 1, 0), index + 2),
    ),
  };
};

export const readSuggestionImage = async (
  tenantId: string,
  post: TStorePost,
  imageKey: TMaybeUndefined<string>,
): Promise<TMaybeUndefined<TSuggestionImage>> => {
  const found = findImage(post, imageKey);
  const assetId = found?.image.asset?._ref;
  if (!found || !assetId) return undefined;

  const [asset] = await queries.contentAssets.listContentAssetsByIds(tenantId, [
    assetId,
  ]);
  if (
    !asset ||
    !isOneOf(CLAUDE_IMAGE_MEDIA_TYPES, asset.mediaType) ||
    !isStoredAssetFileUrl(asset.url)
  ) {
    return undefined;
  }

  return { url: asset.url, surroundingText: found.surroundingText };
};
