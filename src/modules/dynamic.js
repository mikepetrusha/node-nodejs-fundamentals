import path from "path";

const dynamic = async () => {
  const pluginName = process.argv[2];

  if (!pluginName) {
    console.log("Plugin not found");
    process.exit(1);
  }

  try {
    const pathToPlugin = path.join(
      import.meta.dirname,
      "plugins",
      `${pluginName}.js`,
    );

    const plugin = await import(pathToPlugin);

    const result = plugin.run();
    console.log(result);
  } catch (error) {
    console.log("Plugin not found");
    process.exit(1);
  }
};

await dynamic();
