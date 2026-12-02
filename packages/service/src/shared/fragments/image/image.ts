import type { PORTABLE_TEXT_BLOCK_TYPE, TMaybeNull } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import type { TImageFocalPoint } from '@shinefold/service/shared/types/image/image-focal-point';

export const sanityImageAssetFragment = q
  .fragmentForType<'sanity.imageAsset'>()
  .project((sub) => ({
    _id: true,
    _updatedAt: true,
    url: sub.field('url').notNull(),
    metadata: sub
      .field('metadata')
      .project((metaSub) => ({
        lqip: metaSub.field('lqip').nullable(true),
        dimensions: metaSub
          .field('dimensions')
          .project((dimSub) => ({
            width: dimSub.field('width').nullable(true),
            height: dimSub.field('height').nullable(true),
            aspectRatio: dimSub.field('aspectRatio').nullable(true),
          }))
          .nullable(true),
        focalPoint: metaSub.raw<TMaybeNull<TImageFocalPoint>>('focalPoint'),
      }))
      .nullable(true),
  }));

export const sanityImageFragment = q
  .fragmentForType<'imageWithAlt'>()
  .project((sub) => ({
    alt: sub.field('alt').notNull(),
    hotspot: true,
    crop: true,
    asset: sub
      .field('asset')
      .deref()
      .project(sanityImageAssetFragment)
      .notNull(),
  }));

export const sanityImageOptionalFragment = q
  .fragmentForType<'imageWithAlt'>()
  .project((sub) => ({
    alt: sub.field('alt').nullable(true),
    hotspot: true,
    crop: true,
    asset: sub
      .field('asset')
      .deref()
      .project(sanityImageAssetFragment)
      .nullable(true),
  }));

// Same asset resolution as `sanityImageFragment`, but both `asset` and
// `alt` stay nullable so a malformed body-image block degrades gracefully
// instead of failing the whole document.
export const bodyImageFragment = q
  .fragmentForType<typeof PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE>()
  .project((sub) => ({
    alt: sub.field('alt').nullable(true),
    hotspot: true,
    crop: true,
    asset: sub
      .field('asset')
      .deref()
      .project(sanityImageAssetFragment)
      .nullable(true),
  }));
