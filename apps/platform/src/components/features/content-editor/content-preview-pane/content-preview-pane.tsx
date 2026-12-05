'use client';

import { DeviceFrame } from '@platform/components/shared/device-frame';
import { DraftPreviewIframe } from '@platform/components/shared/draft-preview-iframe';
import { DraftPreviewRefusal } from '@platform/components/shared/draft-preview-refusal';
import { Heading } from '@platform/components/shared/heading';
import { PreviewFrame } from '@platform/components/shared/preview-frame';
import { DEVICE_FRAME_FIT } from '@platform/constants/device-frame';
import {
  LOCKED_PREVIEW_MODE,
  PREVIEW_DEVICE,
  PREVIEW_MODE_COLOR_MODE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { usePreviewColorScheme } from '@platform/utils/use-preview-color-scheme/use-preview-color-scheme';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { type ReactNode, useRef, useState } from 'react';

import { useContentPreview } from './use-content-preview';
import { usePreviewFrameMessages } from './use-preview-frame-messages';

const CONTENT_PREVIEW_DEVICES = [PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE];
const PAGE_FIT = { mode: DEVICE_FRAME_FIT.PAGE };

export type TPreviewFocus = {
  moduleId: TMaybeUndefined<string>;
  keptModuleIds?: readonly string[];
};

type TPreviewFraming = {
  heading: ReactNode;
  note?: string;
};

type TContentPreviewPaneProps = {
  tenantId: string;
  documentId: string;
  pageTitle: string;
  siteColorMode: TColorMode;
  focus?: TPreviewFocus;
  savedAt?: Date;
  framing?: TPreviewFraming;
};

export const ContentPreviewPane = ({
  tenantId,
  documentId,
  pageTitle,
  siteColorMode,
  focus,
  savedAt,
  framing,
}: TContentPreviewPaneProps) => {
  const t = useTranslations('contentPreview');
  const { preview, fetchFrameUrl } = useContentPreview(tenantId, documentId);
  const [device, setDevice] = useState<TPreviewDevice>(PREVIEW_DEVICE.DESKTOP);
  const colorScheme = usePreviewColorScheme(LOCKED_PREVIEW_MODE[siteColorMode]);
  const { mode, isDark } = colorScheme;
  const frameRef = useRef<HTMLIFrameElement>(null);
  usePreviewFrameMessages({
    frameRef,
    siteOrigin: preview?.isReady ? new URL(preview.siteUrl).origin : undefined,
    colorMode: PREVIEW_MODE_COLOR_MODE[mode],
    focusedModuleId: focus?.moduleId,
    keptModuleIds: focus?.keptModuleIds,
    savedAt,
    fetchFrameUrl,
  });

  return (
    <PreviewFrame
      ariaLabel={t('paneHeading')}
      controls={
        framing?.heading ?? (
          <Heading level={2} size="previewTitle">
            {t('paneHeading')}
          </Heading>
        )
      }
      actions={
        <PreviewFrame.Toolbar
          device={device}
          onDeviceChange={setDevice}
          devices={CONTENT_PREVIEW_DEVICES}
          colorScheme={colorScheme}
        />
      }
      status={
        preview &&
        !preview.isReady && <DraftPreviewRefusal refusal={preview.refusal} />
      }
      notes={
        <>
          {framing?.note && <p>{framing.note}</p>}
          <p>{t('note')}</p>
        </>
      }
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
