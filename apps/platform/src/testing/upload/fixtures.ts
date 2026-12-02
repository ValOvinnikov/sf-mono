import sharp from 'sharp';

export const buildPngBuffer = (width: number, height: number): Buffer => {
  const buffer = Buffer.alloc(33);
  buffer.write('\x89PNG\r\n\x1a\n', 0, 'latin1');
  buffer.writeUInt32BE(13, 8);
  buffer.write('IHDR', 12, 'latin1');
  buffer.writeUInt32BE(width, 16);
  buffer.writeUInt32BE(height, 20);
  buffer[24] = 8;
  buffer[25] = 6;
  return buffer;
};

export const MOCK_JPEG_WIDTH = 48;
export const MOCK_JPEG_HEIGHT = 32;

export const buildMockJpegBuffer = (
  width = MOCK_JPEG_WIDTH,
  height = MOCK_JPEG_HEIGHT,
  orientation = 1,
): Promise<Buffer> =>
  sharp({ create: { width, height, channels: 3, background: '#336699' } })
    .jpeg()
    .withMetadata({ orientation })
    .toBuffer();
