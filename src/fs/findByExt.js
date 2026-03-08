import path from "path";
import fs from "fs/promises";
import { parseArgs } from "util";

const findByExt = async () => {
  const { values } = parseArgs({
    options: {
      ext: { type: "string" },
    },
  });

  const extToSearch = values?.ext ?? "txt";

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

  const files = await fs.readdir(pathToWorkspace, {
    withFileTypes: true,
    recursive: true,
  });

  const res = [];

  for (const file of files) {
    if (file.isFile()) {
      const fullPath = path.join(file.parentPath, file.name);
      const relativePath = path.relative(pathToWorkspace, fullPath);
      const ext = path.extname(fullPath);
      if (ext === `.${extToSearch}`) res.push(relativePath);
    }
  }

  res.sort().forEach((path) => console.log(path));
};

await findByExt();
