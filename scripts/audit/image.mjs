/**
 * THE IMAGES THE AUDITS READ.
 *
 * The site ships raster files: the social card and the favicon set. The
 * audits read them over HTTP the way a browser reads them, and they read
 * the size of a PNG out of its header, so a link that states a size the
 * file does not have fails the build.
 */

/**
 * The size of a PNG, read from its header.
 *
 * The first chunk of a PNG is the header, and it holds the width and the
 * height of the image as four-byte numbers.
 *
 * @param {Buffer} bytes the file.
 * @returns {{ width: number, height: number } | null} the size, or null when the file is not a PNG.
 */
export function pngSize(bytes) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let index = 0; index < signature.length; index += 1) {
    if (bytes[index] !== signature[index]) return null;
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/**
 * Reads an image over HTTP.
 *
 * @param {string} url the address of the file.
 * @returns {Promise<{ status: number, type: string, bytes: Buffer, size: { width: number, height: number } | null }>}
 */
export async function readImage(url) {
  const response = await fetch(url);
  const bytes = Buffer.from(await response.arrayBuffer());
  return {
    status: response.status,
    type: response.headers.get('content-type') ?? '',
    bytes,
    size: pngSize(bytes),
  };
}
