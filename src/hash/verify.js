import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import stream from "stream/promises";
import { createReadStream } from "fs";

const calculateSHA = async (filePath) => {
  const hash = crypto.createHash("sha256");
  await stream.pipeline(createReadStream(filePath), hash);
  const res = hash.digest("hex");
  return res;
};

const verify = async () => {
  const pathToChecksums = path.join(process.cwd(), "checksums.json");
  const pathToWorkspace = path.join(process.cwd(), "workspace");

  try {
    await fs.access(pathToChecksums);
  } catch (_) {
    throw new Error("FS operation error");
  }

  const checksumsData = await fs.readFile(pathToChecksums);
  const checksums = JSON.parse(checksumsData);

  for (const [file, hash] of Object.entries(checksums)) {
    const pathToFile = path.join(pathToWorkspace, file);
    const fileHash = await calculateSHA(pathToFile);
    if (fileHash === hash) {
      console.log(`${file} — OK`);
    } else console.log(`${file} — FAIL`);
  }
};

await verify();
