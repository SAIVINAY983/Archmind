const zlib = require('zlib');

/**
 * Pure Node.js high-performance ZIP archive generator using node:zlib.
 * Generates standard PKZip 2.0 archives compatible with all OS zip extractors
 * without external npm dependencies.
 */

// DOS Time / Date conversion helper
function getDosDateTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const time =
    ((d.getHours() & 0x1f) << 11) |
    ((d.getMinutes() & 0x3f) << 5) |
    ((Math.floor(d.getSeconds() / 2) & 0x1f) << 0);
  const dt =
    (((d.getFullYear() - 1980) & 0x7f) << 9) |
    (((d.getMonth() + 1) & 0x0f) << 5) |
    ((d.getDate() & 0x1f) << 0);
  return { time, dt };
}

// CRC32 implementation
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Creates a valid, compressed ZIP buffer from an array of files.
 * @param {Array<{ path: string, content: string | Buffer }>} files
 * @returns {Buffer}
 */
function createZipArchive(files) {
  const localFileChunks = [];
  const centralDirectoryChunks = [];
  let currentOffset = 0;

  const { time: dosTime, dt: dosDate } = getDosDateTime();

  for (const file of files) {
    // Normalize path to use forward slashes and remove leading slashes
    const cleanPath = (file.path || file.name || 'file.txt')
      .replace(/\\/g, '/')
      .replace(/^\/+/, '');

    const pathBuffer = Buffer.from(cleanPath, 'utf8');
    const rawContentBuffer = Buffer.isBuffer(file.content)
      ? file.content
      : Buffer.from(file.content || '', 'utf8');

    // Deflate compression
    const compressedBuffer = zlib.deflateRawSync(rawContentBuffer, { level: 9 });
    const isCompressed = compressedBuffer.length < rawContentBuffer.length;
    const finalContent = isCompressed ? compressedBuffer : rawContentBuffer;
    const compressionMethod = isCompressed ? 8 : 0; // 8 = Deflated, 0 = Stored

    const fileCrc = crc32(rawContentBuffer);
    const uncompressedSize = rawContentBuffer.length;
    const compressedSize = finalContent.length;

    // --- Local File Header (30 bytes + path length) ---
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // Signature
    localHeader.writeUInt16LE(20, 4); // Min version to extract (2.0)
    localHeader.writeUInt16LE(0, 6); // General purpose bit flag
    localHeader.writeUInt16LE(compressionMethod, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(fileCrc, 14);
    localHeader.writeUInt32LE(compressedSize, 18);
    localHeader.writeUInt32LE(uncompressedSize, 22);
    localHeader.writeUInt16LE(pathBuffer.length, 26);
    localHeader.writeUInt16LE(0, 28); // Extra field length

    localFileChunks.push(localHeader, pathBuffer, finalContent);

    // --- Central Directory Header (46 bytes + path length) ---
    const cdHeader = Buffer.alloc(46);
    cdHeader.writeUInt32LE(0x02014b50, 0); // Signature
    cdHeader.writeUInt16LE(20, 4); // Version made by
    cdHeader.writeUInt16LE(20, 6); // Min version needed
    cdHeader.writeUInt16LE(0, 8); // Bit flag
    cdHeader.writeUInt16LE(compressionMethod, 10);
    cdHeader.writeUInt16LE(dosTime, 12);
    cdHeader.writeUInt16LE(dosDate, 14);
    cdHeader.writeUInt32LE(fileCrc, 16);
    cdHeader.writeUInt32LE(compressedSize, 20);
    cdHeader.writeUInt32LE(uncompressedSize, 24);
    cdHeader.writeUInt16LE(pathBuffer.length, 28);
    cdHeader.writeUInt16LE(0, 30); // Extra field length
    cdHeader.writeUInt16LE(0, 32); // File comment length
    cdHeader.writeUInt16LE(0, 34); // Disk number start
    cdHeader.writeUInt16LE(0, 36); // Internal file attributes
    cdHeader.writeUInt32LE(0, 38); // External file attributes
    cdHeader.writeUInt32LE(currentOffset, 42); // Relative offset of local header

    centralDirectoryChunks.push(cdHeader, pathBuffer);

    currentOffset += localHeader.length + pathBuffer.length + finalContent.length;
  }

  const centralDirStartOffset = currentOffset;
  const centralDirBuffer = Buffer.concat(centralDirectoryChunks);
  const centralDirSize = centralDirBuffer.length;

  // --- End of Central Directory Record (22 bytes) ---
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // Signature
  eocd.writeUInt16LE(0, 4); // Number of this disk
  eocd.writeUInt16LE(0, 6); // Disk where central directory starts
  eocd.writeUInt16LE(files.length, 8); // Number of central dir records on this disk
  eocd.writeUInt16LE(files.length, 10); // Total number of central dir records
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(centralDirStartOffset, 16);
  eocd.writeUInt16LE(0, 20); // Comment length

  return Buffer.concat([...localFileChunks, centralDirBuffer, eocd]);
}

module.exports = {
  createZipArchive,
  crc32,
};
