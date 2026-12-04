import { GuideSidebarRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-row/guide-sidebar-row';
import { Card } from '@platform/components/shared/card';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { guideSidebarVariants } from './guide-sidebar-variants';

export type TGuideSidebarProps = {
  guide: TPageTreeRow;
  chosenId: string;
  onChoose: (id: string) => void;
  titleField: ReactNode;
};

export const GuideSidebar = ({
  guide,
  chosenId,
  onChoose,
  titleField,
}: TGuideSidebarProps) => {
  const t = useTranslations('guide');
  const { body, list, chapter } = guideSidebarVariants();

  return (
    <Card>
      <Card.Header title={t('sidebar')} />
      <Card.Body className={body()}>
        {titleField}
        <ul className={list()}>
          <li>
            <GuideSidebarRow
              page={guide}
              kind={GUIDE_ROW_KIND.GUIDE}
              isChosen={guide.id === chosenId}
              onChoose={onChoose}
            />
          </li>
          {guide.children.map((chapterRow) => (
            <li key={chapterRow.id} className={chapter()}>
              <GuideSidebarRow
                page={chapterRow}
                kind={GUIDE_ROW_KIND.CHAPTER}
                isChosen={chapterRow.id === chosenId}
                onChoose={onChoose}
              />
              {hasArrayGotItems(chapterRow.children) && (
                <ul className={list()}>
                  {chapterRow.children.map((page) => (
                    <li key={page.id}>
                      <GuideSidebarRow
                        page={page}
                        kind={GUIDE_ROW_KIND.PAGE}
                        isChosen={page.id === chosenId}
                        onChoose={onChoose}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Card.Body>
    </Card>
  );
};
