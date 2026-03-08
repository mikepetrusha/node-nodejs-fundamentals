import stream from "stream/promises";
import { Transform } from "stream";
import { parseArgs } from "util";

const filter = async () => {
  const { values } = parseArgs({
    options: {
      pattern: { type: "string" },
    },
  });

  let remainder = "";

  const transform = new Transform({
    transform(chunk, encoding, callback) {
      const lines = (remainder + chunk.toString()).split("\n");
      remainder = lines.pop();

      for (const line of lines) {
        if (line.includes(values?.pattern)) {
          this.push(line + "\n");
        }
      }

      callback();
    },
    flush(callback) {
      if (remainder.length > 0 && remainder.includes(values?.pattern)) {
        this.push(remainder + "\n");
      }
      callback();
    },
  });

  await stream.pipeline(process.stdin, transform, process.stdout);
};

filter();
