import path from "path";
import fs from "fs/promises";

const readFiles = async (dirPath) => {
  const entries = await fs.readdir(dirPath, {
    withFileTypes: true,
    recursive: true,
  });

  const files = await Promise.all(
    entries.map(async (entry) => {
      const pathToFile = path.join(entry.parentPath, entry.name);
      const relativePath = path.relative(dirPath, pathToFile);

      if (entry.isDirectory()) {
        return {
          path: relativePath,
          type: "directory",
        };
      }

      const content = await fs.readFile(pathToFile, "base64");
      const stats = await fs.stat(pathToFile);

      return {
        path: relativePath,
        type: "file",
        size: stats.size,
        content,
      };
    }),
  );

  return files;
};

const snapshot = async () => {
  const pathToWorkspace = path.join(
    import.meta.dirname,
    "..",
    "..",
    "workspace",
  );

  try {
    await fs.access(pathToWorkspace);
  } catch (error) {
    throw new Error("FS operation failed");
  }

  const entries = await readFiles(pathToWorkspace);

  const result = {
    rootPath: pathToWorkspace,
    entries: entries,
  };

  await fs.writeFile(
    path.join(import.meta.dirname, "..", "..", "snapshot.json"),
    JSON.stringify(result, null, 2),
  );
};

await snapshot();
