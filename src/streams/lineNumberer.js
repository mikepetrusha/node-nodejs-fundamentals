import stream from "stream/promises";
import { Transform } from "stream";

const lineNumberer = async () => {
  let lineNumber = 1;
  let remainder = "";

  const transform = new Transform({
    transform(chunk, encoding, callback) {
      const lines = (remainder + chunk.toString()).split("\n");
      remainder = lines.pop();

      for (const line of lines) {
        this.push(`${lineNumber++} | ${line}\n`);
      }

      callback();
    },
    flush(callback) {
      if (remainder.length > 0) {
        this.push(`${lineNumber++} | ${remainder}\n`);
      }
      callback();
    },
  });

  await stream.pipeline(process.stdin, transform, process.stdout);
};

lineNumberer();
