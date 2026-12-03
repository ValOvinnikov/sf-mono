import { Card } from '@platform/components/shared/card';
import { DetailList } from '@platform/components/shared/detail-list';
import type { TMediaImageDetails } from '@platform/server/content/media/media-library-shapes';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { useLocale, useTranslations } from 'next-intl';

import { AltTextSection } from './components/alt-text-section';
import { DeleteAction } from './components/delete-action';
import { FocalPointSection } from './components/focal-point-section';
import { MediaPanelImage } from './components/media-panel-image';
import { ReplaceAction } from './components/replace-action';
import { UsedOnRow } from './components/used-on-row';
import { mediaDetailPanelVariants } from './media-detail-panel-variants';

export type TMediaDetailPanelProps = {
  image: TMediaImageDetails;
};

export const MediaDetailPanel = ({ image }: TMediaDetailPanelProps) => {
  const t = useTranslations('contentEditor.media');
  const locale = useLocale();
  const { root, title, body } = mediaDetailPanelVariants();
  const {
    url,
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
      <Card>
        <Card.Header title={<span className={title()}>{filename}</span>} />
        <Card.Body>
          <div className={body()}>
            <MediaPanelImage url={url} dimensions={dimensions} isSvg={isSvg} />
            <FocalPointSection />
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
    </aside>
  );
};
