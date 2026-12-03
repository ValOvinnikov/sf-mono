'use client';

import { Radio } from '@base-ui/react/radio';
import {
  MediaTileFace,
  mediaTileVariants,
} from '@platform/components/features/content-editor/media/media-grid/components/media-tile-face';
import { KEY } from '@platform/constants/keyboard';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { KeyboardEvent } from 'react';

export type TMediaChoiceTileProps = {
  tile: TMediaTile;
  isPicked: boolean;
  onChoose: (id: string) => void;
};

export const MediaChoiceTile = ({
  tile,
  isPicked,
  onChoose,
}: TMediaChoiceTileProps) => {
  const chooseOnEnter = (event: KeyboardEvent) => {
    if (event.key !== KEY.ENTER) return;
    event.preventDefault();
    onChoose(tile.id);
  };

  return (
    <Radio.Root
      value={tile.id}
      className={mediaTileVariants({ isSelected: isPicked })}
      onDoubleClick={() => onChoose(tile.id)}
      onKeyDown={chooseOnEnter}
    >
      <MediaTileFace tile={tile} />
    </Radio.Root>
  );
};
