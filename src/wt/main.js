import path from "path";
import fs from "fs/promises";
import os from "os";
import { Worker } from "worker_threads";

const kWayMerge = (sortedChunks) => {
  const result = [];
  const indices = new Array(sortedChunks.length).fill(0);

  while (true) {
    let minValue = Infinity;
    let minChunk = -1;

    for (let i = 0; i < sortedChunks.length; i++) {
      if (
        indices[i] < sortedChunks[i].length &&
        sortedChunks[i][indices[i]] < minValue
      ) {
        minValue = sortedChunks[i][indices[i]];
        minChunk = i;
      }
    }

    if (minChunk === -1) break;

    result.push(minValue);
    indices[minChunk]++;
  }

  return result;
};

const splitIntoChunks = (array, n) => {
  const chunkSize = Math.ceil(array.length / n);
  const chunks = [];

  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }

  return chunks;
};

const sortChunkInWorker = (chunk) => {
  return new Promise((resolve, reject) => {
    const pathToWorker = path.join(import.meta.dirname, "worker.js");
    const worker = new Worker(pathToWorker);
    worker.postMessage(chunk);
    worker.once("message", (sorted) => {
      resolve(sorted);
      worker.terminate();
    });
    worker.once("error", reject);
  });
};

const main = async () => {
  const pathToFile = path.join(process.cwd(), "data.json");
  const file = await fs.readFile(pathToFile);
  const array = JSON.parse(file);

  const cores = os.cpus().length;
  const chunks = splitIntoChunks(array, cores);

  const sortedChunks = await Promise.all(chunks.map(sortChunkInWorker));

  const res = kWayMerge(sortedChunks);
  console.log(res);
};

await main();
