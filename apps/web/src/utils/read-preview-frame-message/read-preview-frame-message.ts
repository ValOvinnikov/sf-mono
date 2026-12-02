import {
  COLOR_MODE,
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TMaybeUndefined,
  type TPreviewFrameEditorMessage,
} from '@shinefold/config';
import { z } from 'zod';

const previewFrameEditorMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal(PREVIEW_FRAME_MESSAGE_TYPE.REFRESH),
    url: z.string(),
  }),
  z.object({
    type: z.literal(PREVIEW_FRAME_MESSAGE_TYPE.FOCUS),
    moduleIds: z.array(z.string()),
    mode: z.enum(PREVIEW_FRAME_FOCUS_MODE),
    outlineColor: z.string(),
  }),
  z.object({
    type: z.literal(PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE),
    colorMode: z.enum(COLOR_MODE),
  }),
]) satisfies z.ZodType<TPreviewFrameEditorMessage>;

export const readPreviewFrameMessage = (
  data: unknown,
): TMaybeUndefined<TPreviewFrameEditorMessage> =>
  previewFrameEditorMessageSchema.safeParse(data).data;
