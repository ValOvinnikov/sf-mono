import {
  PARITY_GEOMETRY_PROPERTIES,
  PARITY_STYLE_PROPERTIES,
} from '@platform/constants/parity-properties';
import { fromKeys } from 'remeda';

import { diffParityMeasures } from './diff-parity-measures';
import type { TParityMeasure } from './parity-types';

const MOCK_ELEMENT = 'tile';
const MOCK_SCREEN_LEFT = 1.14;
const MOCK_ONE_PX_OFF_LEFT = 2.14;
const MOCK_ONE_AND_A_HALF_PX_OFF_LEFT = 2.64;

const mockParityMeasure = (left: number): TParityMeasure => ({
  ...fromKeys(
    [...PARITY_GEOMETRY_PROPERTIES, ...PARITY_STYLE_PROPERTIES],
    () => 0,
  ),
  left,
});

describe(diffParityMeasures.name, () => {
  it('passes a length exactly 1px off', () => {
    expect(
      diffParityMeasures(
        MOCK_ELEMENT,
        mockParityMeasure(MOCK_ONE_PX_OFF_LEFT),
        mockParityMeasure(MOCK_SCREEN_LEFT),
      ),
    ).toStrictEqual([]);
  });

  it('fails a length 1.5px off', () => {
    expect(
      diffParityMeasures(
        MOCK_ELEMENT,
        mockParityMeasure(MOCK_ONE_AND_A_HALF_PX_OFF_LEFT),
        mockParityMeasure(MOCK_SCREEN_LEFT),
      ),
    ).toStrictEqual([
      {
        element: MOCK_ELEMENT,
        property: 'left',
        board: MOCK_ONE_AND_A_HALF_PX_OFF_LEFT,
        screen: MOCK_SCREEN_LEFT,
      },
    ]);
  });
});
