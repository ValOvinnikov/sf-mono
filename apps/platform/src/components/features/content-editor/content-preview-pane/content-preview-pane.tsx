'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { DeviceFrame } from '@platform/components/shared/device-frame';
import { DraftPreviewIframe } from '@platform/components/shared/draft-preview-iframe';
import { DraftPreviewRefusal } from '@platform/components/shared/draft-preview-refusal';
import { Heading } from '@platform/components/shared/heading';
import { IconToolbar } from '@platform/components/shared/icon-toolbar';
import { usePreviewDeviceGroup } from '@platform/components/shared/preview-device-group';
import { PreviewFrame } from '@platform/components/shared/preview-frame';
import { usePreviewModeGroup } from '@platform/components/shared/preview-mode-group';
import { DEVICE_FRAME_FIT } from '@platform/constants/device-frame';
import {
  LOCKED_PREVIEW_MODE,
  PREVIEW_DEVICE,
  PREVIEW_MODE_COLOR_MODE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { usePreviewColorScheme } from '@platform/utils/use-preview-color-scheme/use-preview-color-scheme';
import type { TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { useContentPreview } from './use-content-preview';
import { usePreviewFrameMessages } from './use-preview-frame-messages';

const CONTENT_PREVIEW_DEVICES = [PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE];
const PAGE_FIT = { mode: DEVICE_FRAME_FIT.PAGE };

type TContentPreviewPaneProps = {
  documentId: string;
  pageTitle: string;
  siteColorMode: TColorMode;
  focusedModuleId?: string;
};

export const ContentPreviewPane = ({
  documentId,
  pageTitle,
  siteColorMode,
  focusedModuleId,
}: TContentPreviewPaneProps) => {
  const t = useTranslations('contentPreview');
  const tDevice = useTranslations('devicePreview');
  const {
    references: { tenantId },
    draftSave: { savedAt },
  } = useContentDocumentForm();
  const { preview, fetchFrameUrl } = useContentPreview(tenantId, documentId);
  const [device, setDevice] = useState<TPreviewDevice>(PREVIEW_DEVICE.DESKTOP);
  const { mode, modes, setMode, isDark } = usePreviewColorScheme(
    LOCKED_PREVIEW_MODE[siteColorMode],
  );
  const groups = [
    usePreviewDeviceGroup(device, setDevice, CONTENT_PREVIEW_DEVICES),
    usePreviewModeGroup(mode, setMode, modes),
  ];
  const frameRef = useRef<HTMLIFrameElement>(null);
  usePreviewFrameMessages({
    frameRef,
    siteOrigin: preview?.isReady ? new URL(preview.siteUrl).origin : undefined,
    colorMode: PREVIEW_MODE_COLOR_MODE[mode],
    focusedModuleId,
    savedAt,
    fetchFrameUrl,
  });

  return (
    <PreviewFrame
      ariaLabel={t('heading')}
      controls={
        <Heading level={2} size="previewTitle">
          {t('heading')}
        </Heading>
      }
      actions={
        <IconToolbar ariaLabel={tDevice('toolbarAriaLabel')} groups={groups} />
      }
      status={
        preview &&
        !preview.isReady && <DraftPreviewRefusal refusal={preview.refusal} />
      }
      notes={<p>{t('note')}</p>}
    >
      {preview?.isReady && (
        <PreviewFrame.Stage>
          <DeviceFrame
            device={device}
            chrome={{ host: new URL(preview.publishedUrl).host, isDark }}
            fit={PAGE_FIT}
            isInteractive={true}
          >
            <DraftPreviewIframe
              key={preview.frameUrl}
              ref={frameRef}
              src={preview.frameUrl}
              title={t('frameTitle', { title: pageTitle })}
              device={device}
            />
          </DeviceFrame>
        </PreviewFrame.Stage>
      )}
    </PreviewFrame>
  );
};
