import {
  HTTP_STATUS,
  MEDIA_TYPE,
  REQUEST_HEADER,
  STARTER_PLACEHOLDER_IMAGE_FILES,
} from '@shinefold/config';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';
import { NextResponse } from 'next/server';
import { values } from 'remeda';

type TProps = { params: Promise<{ file: string }> };

export async function GET(
  _request: Request,
  { params }: TProps,
): Promise<NextResponse> {
  const { file } = await params;
  const image = values(STARTER_PLACEHOLDER_IMAGE_FILES).find(
    ({ filename }) => filename === file,
  );
  if (!image) {
    return new NextResponse(null, { status: HTTP_STATUS.NOT_FOUND });
  }

  return new NextResponse(image.svg, {
    headers: {
      [REQUEST_HEADER.CONTENT_TYPE]: MEDIA_TYPE.SVG,
      [CACHE_CONTROL_HEADER]: CACHE_CONTROL.PUBLIC_IMMUTABLE,
    },
  });
}
