'use client';

import { DeviceFrame } from '@platform/components/shared/device-frame';
import { DraftPreviewIframe } from '@platform/components/shared/draft-preview-iframe';
import { DraftPreviewRefusal } from '@platform/components/shared/draft-preview-refusal';
import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import { Heading } from '@platform/components/shared/heading';
import { PreviewFrame } from '@platform/components/shared/preview-frame';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  LOCKED_PREVIEW_MODE,
  PREVIEW_DEVICE,
  PREVIEW_MODE_COLOR_MODE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { adminRoutes } from '@platform/utils/routes/routes';
import { usePreviewColorScheme } from '@platform/utils/use-preview-color-scheme/use-preview-color-scheme';
import { SIZE, type TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { type ReactNode, use, useRef, useState } from 'react';

import { PreviewBasePathContext } from './preview-base-path-context';
import { useContentFrameFit } from './use-content-frame-fit';
import { useContentPreview } from './use-content-preview';
import { usePreviewFrameMessages } from './use-preview-frame-messages';

const CONTENT_PREVIEW_DEVICES = [PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE];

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
  const previewBasePath = use(PreviewBasePathContext);
  const { preview, fetchFrameUrl } = useContentPreview(tenantId, documentId);
  const [device, setDevice] = useState<TPreviewDevice>(PREVIEW_DEVICE.DESKTOP);
  const colorScheme = usePreviewColorScheme(LOCKED_PREVIEW_MODE[siteColorMode]);
  const { mode, isDark } = colorScheme;
  const frameRef = useRef<HTMLIFrameElement>(null);
  const { rootRef, stageRef, fit } = useContentFrameFit(device);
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
    <div ref={rootRef}>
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
          <>
            <PreviewFrame.Toolbar
              device={device}
              onDeviceChange={setDevice}
              devices={CONTENT_PREVIEW_DEVICES}
              colorScheme={colorScheme}
            />
            {previewBasePath && (
              <ExternalLinkButton
                href={adminRoutes.draftPreview(previewBasePath, documentId)}
                variant={BUTTON_VARIANT.GHOST}
                size={SIZE.SM}
                ariaLabel={t('openInNewTab')}
                title={t('openInNewTab')}
              />
            )}
          </>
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
        <PreviewFrame.Stage
          ref={stageRef}
          className={preview?.isReady ? undefined : 'hidden'}
        >
          {preview?.isReady && (
            <DeviceFrame
              device={device}
              chrome={{ host: new URL(preview.publishedUrl).host, isDark }}
              fit={fit}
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
          )}
        </PreviewFrame.Stage>
      </PreviewFrame>
    </div>
  );
};
