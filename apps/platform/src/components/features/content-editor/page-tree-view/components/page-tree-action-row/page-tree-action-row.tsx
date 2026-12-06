import { PageTreeGripSpacer } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-grip-spacer/page-tree-grip-spacer';
import { pageTreeDepthStyle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-depth-style';
import { pageTreeLineVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line-variants';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
import type { IWithChildren } from '@shinefold/config/react';

export type TPageTreeActionRowProps = IWithChildren & {
  depth: number;
};

export const PageTreeActionRow = ({
  depth,
  children,
}: TPageTreeActionRowProps) => {
  const { frame, root, leading, body, heading } = pageTreeLineVariants();

  return (
    <li>
      <div className={frame()} style={pageTreeDepthStyle(depth)}>
        <div className={root()}>
          <span className={leading()} aria-hidden={true}>
            <PageTreeGripSpacer />
            <span className={pageTreeToggleVariants().spacer()} />
          </span>
          <span className={body()}>
            <span
              className={heading({ class: '@page-tree-columns:col-span-6' })}
            >
              {children}
            </span>
          </span>
        </div>
      </div>
    </li>
  );
};
