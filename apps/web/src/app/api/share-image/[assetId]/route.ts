import {
  HTTP_STATUS,
  MEDIA_TYPE,
  REQUEST_HEADER,
  type TMaybeNull,
  type TMaybeUndefined,
} from '@shinefold/config';
import { isNull, isUndefined } from '@shinefold/utils/primitives';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';
import {
  IMAGE_CENTRE,
  SHARE_IMAGE_SEARCH_PARAM,
} from '@web/constants/share-image';
import {
  cutShareImage,
  type TShareImageFocalPoint,
} from '@web/server/share-image/cut-share-image/cut-share-image';
import { findHostStoreAsset } from '@web/server/share-image/find-host-store-asset/find-host-store-asset';
import { NextResponse } from 'next/server';

type TProps = { params: Promise<{ assetId: string }> };

const toCoordinate = (value: TMaybeNull<string>): TMaybeUndefined<number> => {
  if (isNull(value)) return IMAGE_CENTRE;
  const coordinate = Number(value);
  return coordinate >= 0 && coordinate <= 1 ? coordinate : undefined;
};

const toFocalPoint = (
  search: URLSearchParams,
): TMaybeUndefined<TShareImageFocalPoint> => {
  const x = toCoordinate(search.get(SHARE_IMAGE_SEARCH_PARAM.X));
  const y = toCoordinate(search.get(SHARE_IMAGE_SEARCH_PARAM.Y));
  return isUndefined(x) || isUndefined(y) ? undefined : { x, y };
};

export async function GET(
  request: Request,
  { params }: TProps,
): Promise<NextResponse> {
  const focalPoint = toFocalPoint(new URL(request.url).searchParams);
  if (!focalPoint) {
    return new NextResponse(null, { status: HTTP_STATUS.BAD_REQUEST });
  }

  const asset = await findHostStoreAsset((await params).assetId);
  if (!asset) {
    return new NextResponse(null, { status: HTTP_STATUS.NOT_FOUND });
  }

  const file = await fetch(new URL(asset.url, request.url));
  if (!file.ok) {
    throw new Error(`Share image file answered ${file.status}`);
  }

  const image = await cutShareImage(await file.arrayBuffer(), focalPoint);
  return new NextResponse(new Uint8Array(image), {
    headers: {
      [REQUEST_HEADER.CONTENT_TYPE]: MEDIA_TYPE.JPEG,
      [CACHE_CONTROL_HEADER]: CACHE_CONTROL.PUBLIC_IMMUTABLE,
    },
  });
}
