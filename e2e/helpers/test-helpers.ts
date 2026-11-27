import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { deflateSync } from 'node:zlib'

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type, 'ascii')
  const crcBuffer = Buffer.alloc(4)
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0)
  return Buffer.concat([length, typeBuffer, data, crcBuffer])
}

/**
 * Generates a valid solid-color PNG buffer in memory for upload tests
 * without committing binary image fixtures to the repository.
 */
export function createSamplePngBuffer(width = 64, height = 48): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // RGB color type
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = 1 + width * 3
  const raw = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride
    raw[rowStart] = 0 // filter type None
    for (let x = 0; x < width; x += 1) {
      const offset = rowStart + 1 + x * 3
      raw[offset] = 102 // #66B7F2 Bizzat blue
      raw[offset + 1] = 183
      raw[offset + 2] = 242
    }
  }

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

const dbCliPath = path.resolve(process.cwd(), 'e2e/helpers/db-cli.mjs')

export function promoteUserToModeratorByEmail(email: string): string {
  return execFileSync('node', [dbCliPath, 'promote-moderator', email], {
    encoding: 'utf8',
    env: process.env,
  }).trim()
}

export function cleanupListingsByTitleToken(token: string): void {
  execFileSync('node', [dbCliPath, 'cleanup-listings', token], {
    stdio: 'inherit',
    env: process.env,
  })
}
