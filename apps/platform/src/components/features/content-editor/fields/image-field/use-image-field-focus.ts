import { useEffect, useRef } from 'react';

export const useImageFieldFocus = () => {
  const chooseRef = useRef<HTMLButtonElement>(null);
  const shouldFocusChooseRef = useRef(false);

  useEffect(() => {
    if (!shouldFocusChooseRef.current) return;
    shouldFocusChooseRef.current = false;
    chooseRef.current?.focus();
  });

  return {
    chooseRef,
    focusChooseNext: () => {
      shouldFocusChooseRef.current = true;
    },
    pickerFinalFocus: () => chooseRef.current ?? true,
  };
};
