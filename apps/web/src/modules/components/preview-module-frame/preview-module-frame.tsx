import type { IWithChildren } from '@shinefold/config/react';
import {
  PREVIEW_MODULE_FRAME_TEST_ID,
  PREVIEW_MODULE_ID_ATTRIBUTE,
} from '@web/constants/draft-preview';
import { getRequestContext } from '@web/server/request-context/request-context';
import type { ReactNode } from 'react';

import { previewModuleFrameVariants } from './preview-module-frame-variants';

export interface IPreviewModuleFrameProps extends IWithChildren {
  moduleId: string;
}

/** Lets the editor framing a draft render find each module by its document id. */
export const PreviewModuleFrame = async ({
  moduleId,
  children,
}: IPreviewModuleFrameProps): Promise<ReactNode> => {
  const { isDraftPreview } = await getRequestContext();
  if (!isDraftPreview) return children;

  return (
    <div
      {...{ [PREVIEW_MODULE_ID_ATTRIBUTE]: moduleId }}
      data-testid={PREVIEW_MODULE_FRAME_TEST_ID}
      className={previewModuleFrameVariants()}
    >
      {children}
    </div>
  );
};
