import { Card } from '@platform/components/shared/card';
import { DetailList } from '@platform/components/shared/detail-list';
import type {
  TMediaImageDetails,
  TMediaImageUse,
  TMediaUploadLimits,
} from '@platform/server/content/media/media-library-shapes';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useLocale, useTranslations } from 'next-intl';

import { AssetAutosaveProvider } from './asset-autosave-provider';
import { AltTextSection } from './components/alt-text-section';
import { AssetSaveStatus } from './components/asset-save-status/asset-save-status';
import { DeleteAction } from './components/delete-action';
import { FocalPointSection } from './components/focal-point-section';
import { ReplaceAction } from './components/replace-action';
import { ReplaceStatus } from './components/replace-status';
import { UsedOnRow } from './components/used-on-row';
import { mediaDetailPanelVariants } from './media-detail-panel-variants';
import { MediaReplaceProvider } from './media-replace-provider';

export type TMediaDetailPanelProps = {
  tenantId: string;
  image: TMediaImageDetails;
  uses: TMaybeUndefined<TMediaImageUse[]>;
  uploadLimits: TMaybeUndefined<TMediaUploadLimits>;
  isArchived: boolean;
  gridHref: string;
  languages: Pick<TContentModelContext, 'defaultLanguage' | 'liveLanguages'>;
};

export const MediaDetailPanel = ({
  tenantId,
  image,
  uses,
  uploadLimits,
  isArchived,
  gridHref,
  languages: { defaultLanguage, liveLanguages },
}: TMediaDetailPanelProps) => {
  const t = useTranslations('contentEditor.media');
  const locale = useLocale();
  const { root, title, body, actions } = mediaDetailPanelVariants();
  const {
    id,
    filename,
    isSvg,
    dimensions,
    sizeBytes,
    createdAt,
    createdByName,
    altText,
  } = image;
  const size = formatByteSize(sizeBytes, locale);
  const date = formatDate(createdAt, locale);

  const describeSize = () => {
    if (isSvg) return t('svgSize', { size });
    return dimensions ? t('dimensions', { ...dimensions, size }) : size;
  };
  const sizeText = describeSize();

  return (
    <aside aria-label={t('detailsLabel')} className={root()}>
      <AssetAutosaveProvider tenantId={tenantId} assetId={id}>
        <MediaReplaceProvider
          tenantId={tenantId}
          image={image}
          uploadLimits={uploadLimits}
        >
          <Card>
            <Card.Header
              title={<span className={title()}>{filename}</span>}
              actions={<AssetSaveStatus />}
            />
            <Card.Body>
              <div className={body()}>
                <ReplaceStatus>
                  <FocalPointSection image={image} isReadOnly={isArchived} />
                </ReplaceStatus>
                <AltTextSection
                  altText={altText}
                  defaultLanguage={defaultLanguage}
                  languages={liveLanguages}
                  isReadOnly={isArchived}
                />
                <DetailList>
                  <DetailList.Row label={t('size')}>{sizeText}</DetailList.Row>
                  <DetailList.Row label={t('uploadedOn')}>
                    {createdByName
                      ? t('uploadedBy', { date, name: createdByName })
                      : date}
                  </DetailList.Row>
                  {uses && <UsedOnRow uses={uses} />}
                </DetailList>
                {!isArchived && (
                  <div className={actions()}>
                    <ReplaceAction />
                    <DeleteAction
                      tenantId={tenantId}
                      assetId={id}
                      filename={filename}
                      uses={uses}
                      gridHref={gridHref}
                    />
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </MediaReplaceProvider>
      </AssetAutosaveProvider>
    </aside>
  );
};
