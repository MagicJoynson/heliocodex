// A picture 24 pixels wide, written into the page, so that the box holds a blurred copy while the real one is on its way.
import { join } from 'node:path';
import sharp from 'sharp';

export async function tinyPicture(src: string): Promise<string> {
  const copy = await sharp(join(process.cwd(), 'public', src)).resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  return `url(data:image/webp;base64,${copy.toString('base64')})`;
}
