import type { THttpStatus } from '@shinefold/config/constants';
import { NextResponse } from 'next/server';

export const messageResponse = (
  message: string,
  status: THttpStatus,
): NextResponse => NextResponse.json({ message }, { status });
