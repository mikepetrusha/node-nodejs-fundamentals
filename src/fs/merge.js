import path from "path";
import fs from "fs/promises";
import { parseArgs } from "util";

const merge = async () => {
  const { values } = parseArgs({
    options: {
      files: { type: "string" },
    },
  });

  const providedFiles = values?.files?.split(",");

  const pathToWorkspaceParts = path.join(
    import.meta.dirname,
    "..",
    "..",
    "workspace",
    "parts",
  );

  const pathToMergedFile = path.join(
    import.meta.dirname,
    "..",
    "..",
    "workspace",
    "merged.txt",
  );

  try {
    const files = await fs.readdir(pathToWorkspaceParts);
    const filteredFiles =
      providedFiles ?? files.filter((file) => file.endsWith(".txt")).sort();

    if (filteredFiles.length === 0) throw new Error("FS operation failed");

    for (const file of filteredFiles) {
      const pathToFile = path.join(pathToWorkspaceParts, file);
      const content = await fs.readFile(pathToFile, { encoding: "utf8" });
      await fs.appendFile(pathToMergedFile, content);
    }
  } catch (_) {
    throw new Error("FS operation failed");
  }
};

await merge();
