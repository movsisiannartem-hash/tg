import { Buffer } from "node:buffer";
// WebP extended container with full, opaque frames. No runtime video codec or autoplay permission.
function chunk(name, bytes) {
  const header = Buffer.alloc(8);
  header.write(name);
  header.writeUInt32LE(bytes.length, 4);
  return Buffer.concat([header, bytes, Buffer.alloc(bytes.length % 2)]);
}
export function animated(frames, size, fps) {
  const header = Buffer.alloc(10);
  header[0] = 2;
  header.writeUIntLE(size - 1, 4, 3);
  header.writeUIntLE(size - 1, 7, 3);
  const body = [
    Buffer.from("WEBP"),
    chunk("VP8X", header),
    chunk("ANIM", Buffer.from([0, 0, 0, 255, 1, 0])),
  ];
  for (const [index, frame] of frames.entries()) {
    // Chrome can prepend an ICC profile. Carry only the frame bitstream.
    let start = 12;
    while (
      start + 8 <= frame.length &&
      frame.toString("ascii", start, start + 4) !== "VP8 "
    ) {
      const size = frame.readUInt32LE(start + 4);
      start += 8 + size + (size % 2);
    }
    if (start + 8 > frame.length) throw new Error("Expected opaque VP8 frame");
    const h = Buffer.alloc(16);
    h.writeUIntLE(size - 1, 6, 3);
    h.writeUIntLE(size - 1, 9, 3);
    // Round absolute presentation times so 16/17 ms intervals never drift.
    const ms =
      Math.round(((index + 1) * 1000) / fps) - Math.round((index * 1000) / fps);
    h.writeUIntLE(ms, 12, 3);
    h[15] = 2;
    body.push(chunk("ANMF", Buffer.concat([h, frame.subarray(start)])));
  }
  return chunk("RIFF", Buffer.concat(body));
}
