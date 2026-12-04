import { uploadMediaFile } from '@platform/components/features/content-editor/media/upload-media-file';
import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type {
  TMediaImageDetails,
  TMediaUploadLimits,
} from '@platform/server/content/media/media-library-shapes';
import { quickCheckMediaFile } from '@platform/utils/media-quick-check/media-quick-check';
import {
  useUploadRefusalText,
  type TUploadRefusalState,
} from '@platform/utils/use-upload-error-text/use-upload-error-text';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TMediaReplaceState = Pick<
  TMediaUploadItem,
  'phase' | 'progress' | 'refusal'
>;

export type TUseMediaReplaceOptions = {
  tenantId: string;
  image: Pick<TMediaImageDetails, 'id' | 'filename' | 'sizeBytes'>;
  uploadLimits: TMaybeUndefined<TMediaUploadLimits>;
};

const RUNNING_PHASES = [
  MEDIA_UPLOAD_PHASE.UPLOADING,
  MEDIA_UPLOAD_PHASE.PROCESSING,
];

export const useMediaReplace = ({
  tenantId,
  image,
  uploadLimits,
}: TUseMediaReplaceOptions) => {
  const t = useTranslations('contentEditor.media');
  const toast = useToast();
  const router = useRouter();
  const refusalText = useUploadRefusalText();
  const [state, setState] = useState<TMaybeUndefined<TMediaReplaceState>>();
  const isReplacing = Boolean(state && isOneOf(RUNNING_PHASES, state.phase));

  const refuse = (refusal: TUploadRefusalState) =>
    setState({
      phase: MEDIA_UPLOAD_PHASE.REFUSED,
      progress: 0,
      refusal: refusalText(refusal),
    });

  const fail = () => {
    setState(undefined);
    toast.error({ message: t('replaceFailed') });
  };

  const quickCheck = (file: File) =>
    uploadLimits &&
    quickCheckMediaFile(file, {
      uploadLimitBytes: uploadLimits.uploadLimitBytes,
      remainingBytes: uploadLimits.remainingBytes + image.sizeBytes,
    });

  const replaceFile = async (file: File) => {
    const quickRefusal = quickCheck(file);
    if (quickRefusal) return refuse(quickRefusal);

    setState({ phase: MEDIA_UPLOAD_PHASE.UPLOADING, progress: 0 });
    try {
      const result = await uploadMediaFile({
        tenantId,
        file,
        replacedAssetId: image.id,
        onProgress: (progress) =>
          setState({ phase: MEDIA_UPLOAD_PHASE.UPLOADING, progress }),
        onProcessing: () =>
          setState({ phase: MEDIA_UPLOAD_PHASE.PROCESSING, progress: 0 }),
      });
      if (isOutcomeSuccess(result)) {
        setState(undefined);
        toast.success({ message: t('replaced') });
        router.refresh();
      } else if (isOutcomeRefused(result)) {
        refuse(result);
      } else {
        fail();
      }
    } catch {
      fail();
    }
  };

  return { state, isReplacing, filename: image.filename, replaceFile };
};
