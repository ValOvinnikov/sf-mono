import {
  HTTP_STATUS,
  REQUEST_HEADER,
  type TImageFocalPoint,
  type TMaybeNull,
  type TMaybeUndefined,
} from '@shinefold/config';
import { isNull, isUndefined } from '@shinefold/utils/primitives';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';
import {
  SHARE_IMAGE_MEDIA_TYPE,
  SHARE_IMAGE_SEARCH_PARAM,
} from '@web/constants/share-image';
import { cutShareImage } from '@web/server/share-image/cut-share-image/cut-share-image';
import { findHostStoreAsset } from '@web/server/share-image/find-host-store-asset/find-host-store-asset';
import { toShareImageCoordinate } from '@web/utils/to-share-image-coordinate';
import { NextResponse } from 'next/server';

type TProps = { params: Promise<{ assetId: string }> };

const toCoordinate = (value: TMaybeNull<string>): TMaybeUndefined<number> => {
  if (isNull(value)) return undefined;
  const coordinate = Number(value);
  const isCanonical =
    coordinate >= 0 &&
    coordinate <= 1 &&
    toShareImageCoordinate(coordinate) === value;
  return isCanonical ? coordinate : undefined;
};

const toFocalPoint = (
  search: URLSearchParams,
): TMaybeUndefined<TImageFocalPoint> => {
  const x = toCoordinate(search.get(SHARE_IMAGE_SEARCH_PARAM.X));
  const y = toCoordinate(search.get(SHARE_IMAGE_SEARCH_PARAM.Y));
  return isUndefined(x) || isUndefined(y) ? undefined : { x, y };
};

const notFoundResponse = () =>
  new NextResponse(null, { status: HTTP_STATUS.NOT_FOUND });

export async function GET(
  request: Request,
  { params }: TProps,
): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const focalPoint = toFocalPoint(searchParams);
  if (!focalPoint) return notFoundResponse();

  const asset = await findHostStoreAsset((await params).assetId);
  const isCurrentVersion =
    asset?.updatedAt.toISOString() ===
    searchParams.get(SHARE_IMAGE_SEARCH_PARAM.VERSION);
  if (!asset || !isCurrentVersion) return notFoundResponse();

  const file = await fetch(new URL(asset.url, request.url));
  if (!file.ok) {
    throw new Error(`Share image file answered ${file.status}`);
  }

  const image = await cutShareImage(await file.arrayBuffer(), focalPoint);
  return new NextResponse(new Uint8Array(image), {
    headers: {
      [REQUEST_HEADER.CONTENT_TYPE]: SHARE_IMAGE_MEDIA_TYPE,
      [CACHE_CONTROL_HEADER]: CACHE_CONTROL.PUBLIC_IMMUTABLE_CDN,
    },
  });
}
