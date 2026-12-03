'use client';

import { LG_BREAKPOINT_PX } from '@platform/constants/breakpoint';
import {
  FOCAL_POINT_CENTRE,
  FOCAL_POINT_IMAGE_TEST_ID,
  FOCAL_POINT_MAX_PERCENT,
} from '@platform/constants/focal-point';
import { MEDIA_PANEL_VIEWPORT_PERCENT } from '@platform/constants/media';
import type { TMediaImageDetails } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { toObjectPosition, toPercent } from '@shinefold/utils/object-position';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { CSSProperties } from 'react';

import { FocalPointPreviews } from './components/focal-point-previews/focal-point-previews';
import { focalPointControlVariants } from './focal-point-control-variants';
import { toWholePercent } from './focal-point-percent';
import { useFocalPointInput } from './use-focal-point-input';

const IMAGE_SIZES = `(min-width: ${LG_BREAKPOINT_PX}px) ${MEDIA_PANEL_VIEWPORT_PERCENT}vw, 100vw`;

type TFocalPointImage = Pick<
  TMediaImageDetails,
  'url' | 'dimensions' | 'isSvg'
>;

export type TFocalPointControlProps = {
  image: TFocalPointImage;
  focalPoint: TMaybeUndefined<TFocalPoint>;
  onChange: (point: TFocalPoint) => void;
  isReadOnly?: boolean;
};

export const FocalPointControl = ({
  image,
  focalPoint = FOCAL_POINT_CENTRE,
  onChange,
  isReadOnly = false,
}: TFocalPointControlProps) => {
  const t = useTranslations('contentEditor.focalPoint');
  const { url, dimensions, isSvg } = image;
  const { pointRef, frameHandlers, onPointKeyDown } = useFocalPointInput({
    point: focalPoint,
    onChange,
    isReadOnly,
  });
  const position = toObjectPosition(focalPoint);
  const x = toWholePercent(focalPoint.x);
  const y = toWholePercent(focalPoint.y);
  const ratio = dimensions ? dimensions.width / dimensions.height : 1;
  const frameStyle = {
    aspectRatio: ratio,
    '--focal-image-ratio': ratio,
  } as CSSProperties;
  const {
    root,
    frame,
    image: imageClass,
    point,
    marker,
  } = focalPointControlVariants({
    hasDimensions: Boolean(dimensions),
    isReadOnly,
  });

  return (
    <div className={root()}>
      <span
        className={frame()}
        style={frameStyle}
        data-testid={FOCAL_POINT_IMAGE_TEST_ID}
        {...frameHandlers}
      >
        <Image
          src={url}
          alt=""
          fill={true}
          sizes={IMAGE_SIZES}
          className={imageClass()}
          draggable={false}
          unoptimized={isSvg}
        />
        <span
          ref={pointRef}
          role="slider"
          tabIndex={0}
          className={point()}
          style={{
            left: toPercent(focalPoint.x),
            top: toPercent(focalPoint.y),
          }}
          aria-label={t('label')}
          aria-roledescription={t('roleDescription')}
          aria-valuenow={x}
          aria-valuemin={0}
          aria-valuemax={FOCAL_POINT_MAX_PERCENT}
          aria-valuetext={t('valueText', { x, y })}
          aria-disabled={isReadOnly || undefined}
          onKeyDown={onPointKeyDown}
        >
          <span className={marker()} />
        </span>
      </span>
      <FocalPointPreviews url={url} isSvg={isSvg} position={position} />
    </div>
  );
};
