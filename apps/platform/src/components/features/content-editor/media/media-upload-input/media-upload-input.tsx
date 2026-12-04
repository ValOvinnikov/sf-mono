import { INPUT_TYPE } from '@platform/constants/input-type';
import {
  ACCEPTED_MEDIA_TYPES,
  MEDIA_UPLOAD_INPUT_TEST_ID,
} from '@platform/constants/media';
import type { ChangeEvent, Ref } from 'react';

export type TMediaUploadInputProps = {
  inputRef: Ref<HTMLInputElement>;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export const MediaUploadInput = ({
  inputRef,
  onChange,
}: TMediaUploadInputProps) => (
  <input
    ref={inputRef}
    type={INPUT_TYPE.FILE}
    multiple={true}
    accept={ACCEPTED_MEDIA_TYPES.join(',')}
    hidden={true}
    onChange={onChange}
    data-testid={MEDIA_UPLOAD_INPUT_TEST_ID}
  />
);
