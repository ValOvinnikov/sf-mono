import { Card } from '@platform/components/shared/card';
import { DetailList } from '@platform/components/shared/detail-list';
import type { TMediaImageDetails } from '@platform/server/content/media/media-library-shapes';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { useLocale, useTranslations } from 'next-intl';

import { AssetAutosaveProvider } from './asset-autosave-provider';
import { AltTextSection } from './components/alt-text-section';
import { AssetSaveStatus } from './components/asset-save-status/asset-save-status';
import { DeleteAction } from './components/delete-action';
import { FocalPointSection } from './components/focal-point-section';
import { ReplaceAction } from './components/replace-action';
import { UsedOnRow } from './components/used-on-row';
import { mediaDetailPanelVariants } from './media-detail-panel-variants';

export type TMediaDetailPanelProps = {
  image: TMediaImageDetails;
  tenantId: string;
  isReadOnly: boolean;
};

export const MediaDetailPanel = ({
  image,
  tenantId,
  isReadOnly,
}: TMediaDetailPanelProps) => {
  const t = useTranslations('contentEditor.media');
  const locale = useLocale();
  const { root, title, body } = mediaDetailPanelVariants();
  const {
    id,
    filename,
    isSvg,
    dimensions,
    sizeBytes,
    createdAt,
    createdByName,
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
        <Card>
          <Card.Header
            title={<span className={title()}>{filename}</span>}
            actions={<AssetSaveStatus />}
          />
          <Card.Body>
            <div className={body()}>
              <FocalPointSection image={image} isReadOnly={isReadOnly} />
              <AltTextSection />
              <DetailList>
                <DetailList.Row label={t('size')}>{sizeText}</DetailList.Row>
                <DetailList.Row label={t('uploadedOn')}>
                  {createdByName
                    ? t('uploadedBy', { date, name: createdByName })
                    : date}
                </DetailList.Row>
                <UsedOnRow />
              </DetailList>
              <ReplaceAction />
              <DeleteAction />
            </div>
          </Card.Body>
        </Card>
      </AssetAutosaveProvider>
    </aside>
  );
};
