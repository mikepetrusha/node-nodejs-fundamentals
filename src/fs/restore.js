import fs from "fs/promises";
import path from "path";

const restore = async () => {
  const pathToSnapshot = path.join(
    import.meta.dirname,
    "..",
    "..",
    "snapshot.json",
  );

  const pathToRestoredFolder = path.join(
    import.meta.dirname,
    "..",
    "..",
    "workspace_restored",
  );

  try {
    const data = await fs.readFile(pathToSnapshot);

    const content = JSON.parse(data);
    await fs.mkdir(pathToRestoredFolder);

    Promise.all(
      content.entries.map(async (entry) => {
        const entryPath = path.join(pathToRestoredFolder, entry.path);

        if (entry.type === "directory") {
          await fs.mkdir(entryPath, { recursive: true });
        }

        if (entry.type === "file") {
          const parentDir = path.dirname(entryPath);
          await fs.mkdir(parentDir, { recursive: true });
          const decoded = Buffer.from(entry.content, "base64").toString(
            "utf-8",
          );
          await fs.writeFile(entryPath, decoded, { encoding: "utf-8" });
        }
      }),
    );
  } catch (error) {
    throw Error("FS operation failed");
  }
};

await restore();
