import DensityCompact from '@platform/assets/look-glyphs/density-compact.svg';
import DensityDefault from '@platform/assets/look-glyphs/density-default.svg';
import RadiusScaleLg from '@platform/assets/look-glyphs/radius-scale-lg.svg';
import RadiusScaleMd from '@platform/assets/look-glyphs/radius-scale-md.svg';
import RadiusScaleNone from '@platform/assets/look-glyphs/radius-scale-none.svg';
import RadiusScaleSm from '@platform/assets/look-glyphs/radius-scale-sm.svg';
import RadiusScaleXl from '@platform/assets/look-glyphs/radius-scale-xl.svg';
import AlignmentCenter from '@platform/assets/option-tile-glyphs/alignment-center.svg';
import AlignmentLeft from '@platform/assets/option-tile-glyphs/alignment-left.svg';
import AlignmentRight from '@platform/assets/option-tile-glyphs/alignment-right.svg';
import CardStyleAccentBar from '@platform/assets/option-tile-glyphs/card-style-accent-bar.svg';
import CardStyleFilled from '@platform/assets/option-tile-glyphs/card-style-filled.svg';
import CardStyleOutlined from '@platform/assets/option-tile-glyphs/card-style-outlined.svg';
import CardStylePlain from '@platform/assets/option-tile-glyphs/card-style-plain.svg';
import CardStyleRaised from '@platform/assets/option-tile-glyphs/card-style-raised.svg';
import DisplayModeCarousel from '@platform/assets/option-tile-glyphs/display-mode-carousel.svg';
import DisplayModeGrid from '@platform/assets/option-tile-glyphs/display-mode-grid.svg';
import GridColumnsFour from '@platform/assets/option-tile-glyphs/grid-columns-four.svg';
import GridColumnsThree from '@platform/assets/option-tile-glyphs/grid-columns-three.svg';
import GridColumnsTwo from '@platform/assets/option-tile-glyphs/grid-columns-two.svg';
import ImageShapeCircle from '@platform/assets/option-tile-glyphs/image-shape-circle.svg';
import ImageShapeIcon from '@platform/assets/option-tile-glyphs/image-shape-icon.svg';
import ImageShapeSquare from '@platform/assets/option-tile-glyphs/image-shape-square.svg';
import ImageShapeWide from '@platform/assets/option-tile-glyphs/image-shape-wide.svg';
import type { TGlyph } from '@platform/components/shared/icon';
import {
  CARD_IMAGE_SHAPE,
  CARD_STYLE,
  CONTENT_ALIGNMENT,
  DENSITY,
  DISPLAY_MODE,
  GRID_COLUMNS,
  RADIUS_SCALE,
} from '@shinefold/config/constants';

export const OPTION_TILE_GLYPH_REGISTRY = {
  [CONTENT_ALIGNMENT.LEFT]: AlignmentLeft,
  [CONTENT_ALIGNMENT.CENTER]: AlignmentCenter,
  [CONTENT_ALIGNMENT.RIGHT]: AlignmentRight,
  [DISPLAY_MODE.GRID]: DisplayModeGrid,
  [DISPLAY_MODE.CAROUSEL]: DisplayModeCarousel,
  [CARD_IMAGE_SHAPE.WIDE]: ImageShapeWide,
  [CARD_IMAGE_SHAPE.SQUARE]: ImageShapeSquare,
  [CARD_IMAGE_SHAPE.CIRCLE]: ImageShapeCircle,
  [CARD_IMAGE_SHAPE.ICON]: ImageShapeIcon,
  [CARD_STYLE.ACCENT_BAR]: CardStyleAccentBar,
  [CARD_STYLE.OUTLINED]: CardStyleOutlined,
  [CARD_STYLE.FILLED]: CardStyleFilled,
  [CARD_STYLE.RAISED]: CardStyleRaised,
  [CARD_STYLE.PLAIN]: CardStylePlain,
  [GRID_COLUMNS.TWO]: GridColumnsTwo,
  [GRID_COLUMNS.THREE]: GridColumnsThree,
  [GRID_COLUMNS.FOUR]: GridColumnsFour,
  [RADIUS_SCALE.NONE]: RadiusScaleNone,
  [RADIUS_SCALE.SM]: RadiusScaleSm,
  [RADIUS_SCALE.MD]: RadiusScaleMd,
  [RADIUS_SCALE.LG]: RadiusScaleLg,
  [RADIUS_SCALE.XL]: RadiusScaleXl,
  [DENSITY.DEFAULT]: DensityDefault,
  [DENSITY.COMPACT]: DensityCompact,
} as const satisfies Record<string, TGlyph>;
