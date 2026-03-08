import fs from "fs/promises";
import path from "path";
import { createReadStream, createWriteStream } from "fs";
import { Readable } from "stream";
import { pipeline } from "stream/promises";
import { createBrotliCompress } from "zlib";

const pathToCompress = path.join(process.cwd(), "workspace", "toCompress");
const pathToCompressed = path.join(process.cwd(), "workspace", "compressed");
const pathTOArchiveFile = path.join(
  process.cwd(),
  "workspace",
  "compressed",
  "archive.br",
);

const findPathOfFiles = async (dir) => {
  const entries = await fs.readdir(dir, {
    recursive: true,
    withFileTypes: true,
  });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
};

const generateStream = async function* (files) {
  for (const filePath of files) {
    const { size } = await fs.stat(filePath);
    const relativePath = path.relative(pathToCompress, filePath);
    const meta = JSON.stringify({ path: relativePath, size });

    const metaLengthBuf = Buffer.alloc(4);
    metaLengthBuf.writeUInt32BE(Buffer.byteLength(meta));
    yield metaLengthBuf;

    yield Buffer.from(meta);

    for await (const chunk of createReadStream(filePath)) {
      yield chunk;
    }
  }
};

const compressDir = async () => {
  try {
    await fs.access(pathToCompress);
  } catch (_) {
    throw new Error("FS operation failed");
  }

  await fs.mkdir(pathToCompressed, { recursive: true });

  const files = await findPathOfFiles(pathToCompress);

  await pipeline(
    Readable.from(generateStream(files)),
    createBrotliCompress(),
    createWriteStream(pathTOArchiveFile),
  );
};

await compressDir();
