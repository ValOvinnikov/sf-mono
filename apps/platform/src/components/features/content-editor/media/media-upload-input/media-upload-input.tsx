import { INPUT_TYPE } from '@platform/constants/input-type';
import {
  ACCEPTED_MEDIA_TYPES,
  MEDIA_UPLOAD_INPUT_TEST_ID,
} from '@platform/constants/media';
import type { IWithDataTestId } from '@shinefold/config/types';
import type { ChangeEvent, Ref } from 'react';

export type TMediaUploadInputProps = IWithDataTestId & {
  inputRef: Ref<HTMLInputElement>;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  isMultiple?: boolean;
};

export const MediaUploadInput = ({
  inputRef,
  onChange,
  isMultiple = true,
  dataTestId = MEDIA_UPLOAD_INPUT_TEST_ID,
}: TMediaUploadInputProps) => (
  <input
    ref={inputRef}
    type={INPUT_TYPE.FILE}
    multiple={isMultiple}
    accept={ACCEPTED_MEDIA_TYPES.join(',')}
    hidden={true}
    onChange={onChange}
    data-testid={dataTestId}
  />
);
