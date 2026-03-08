import { parseArgs } from "util";

const hexToAnsi = (hex) => {
  if (typeof hex !== "string") return null;
  const normalized = hex.startsWith("#") ? hex : `#${hex}`;
  if (!/^#[0-9a-fA-F]{6}$/.test(normalized)) return null;
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  return `\x1b[38;2;${r};${g};${b}m`;
};

const progress = () => {
  const { values } = parseArgs({
    options: {
      duration: { type: "string" },
      interval: { type: "string" },
      length: { type: "string" },
      color: { type: "string" },
    },
  });

  const duration = parseInt(values?.duration) || 5000;
  const length = parseInt(values?.length) || 30;
  const interval = parseInt(values?.interval) || 100;
  const steps = duration / interval;
  const color = hexToAnsi(values?.color);
  const reset = "\x1b[0m";
  let currentStep = 0;

  const updateProgress = () => {
    const percent = Math.min(100, (currentStep / steps) * 100);
    const filledLength = Math.floor((percent / 100) * length);
    const emptyLength = length - filledLength;

    const filled = "█".repeat(filledLength);
    const empty = " ".repeat(emptyLength);
    const coloredFilled = color ? `${color}${filled}${reset}` : filled;

    let bar = `[${coloredFilled}${empty}] ${percent.toFixed(0)}%`;

    process.stdout.write(`\r${bar}`);

    if (currentStep >= steps) {
      clearInterval(timer);
      console.log("\nDone!");
    }

    currentStep++;
  };

  const timer = setInterval(updateProgress, interval);
};

progress();
