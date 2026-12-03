import nextImage from 'next/image.js';

// Vite's browser pre-bundle hands next/image's CommonJS exports over whole, so the component sits one `default` deeper.
const { default: Image } = nextImage as unknown as {
  default: typeof nextImage;
};

export default Image;
