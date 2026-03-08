import fs from "fs/promises";
import path, { dirname } from "path";
import { createReadStream } from "fs";
import { Writable } from "stream";
import { pipeline } from "stream/promises";
import { createBrotliDecompress } from "zlib";

const pathToArchiveFile = path.join(
  process.cwd(),
  "workspace",
  "compressed",
  "archive.br",
);

const pathToDecompressed = path.join(
  process.cwd(),
  "workspace",
  "decompressed",
);

const decompressDir = async () => {
  try {
    await fs.access(pathToArchiveFile);
  } catch (_) {
    throw new Error("FS operation failed");
  }

  await fs.mkdir(pathToDecompressed, { recursive: true });

  const chunks = [];

  const collector = new Writable({
    write(chunk, encoding, callback) {
      chunks.push(chunk);
      callback();
    },
  });

  await pipeline(
    createReadStream(pathToArchiveFile),
    createBrotliDecompress(),
    collector,
  );

  const buf = Buffer.concat(chunks);
  let offset = 0;

  while (offset < buf.length) {
    const metaLength = buf.readUint32BE(offset);
    offset += 4;

    const meta = JSON.parse(
      buf.subarray(offset, offset + metaLength).toString(),
    );
    offset += metaLength;

    const content = buf.subarray(offset, offset + meta.size);
    offset += meta.size;

    const filePath = path.join(pathToDecompressed, meta.path);
    await fs.mkdir(dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, content);
  }
};

await decompressDir();
