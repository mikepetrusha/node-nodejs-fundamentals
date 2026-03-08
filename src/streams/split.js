import { parseArgs } from "util";
import { createReadStream, createWriteStream } from "fs";
import { Transform } from "stream";
import { pipeline } from "stream/promises";
import path from "path";

const split = async () => {
  const { values } = parseArgs({
    options: {
      lines: { type: "string" },
    },
  });

  const maxLines = values?.lines ?? 10;

  let remainder = "";
  let chunkIndex = 1;
  let currentLines = 0;
  let currentWriter = createWriteStream(`chunk_${chunkIndex}.txt`);

  const transform = new Transform({
    async transform(chunk, encoding, callback) {
      const lines = (remainder + chunk.toString()).split("\n");
      remainder = lines.pop();

      for (const line of lines) {
        if (currentLines >= maxLines) {
          await new Promise((resolve) => currentWriter.end(resolve));
          chunkIndex++;
          currentLines = 0;
          currentWriter = createWriteStream(`chunk_${chunkIndex}.txt`);
        }
        currentWriter.write(line + "\n");
        currentLines++;
      }
      callback();
    },

    async _flush(callback) {
      if (remainder.length > 0) {
        if (currentLines >= maxLines) {
          await new Promise((resolve) => currentWriter.end(resolve));
          chunkIndex++;
          currentWriter = createWriteStream(`chunk_${chunkIndex}.txt`);
        }
        currentWriter.write(remainder + "\n");
      }
      await new Promise((resolve) => currentWriter.end(resolve));
      callback();
    },
  });

  const pathToSource = path.join(process.cwd(), "source.txt");
  await pipeline(createReadStream(pathToSource), transform);
};

await split();
