import { execFileSync } from "node:child_process";

export default {
  updated: ({ page }) => {
    const seconds = execFileSync(
      "git", ["log", "-1", "--format=%ct", "--", page.inputPath],
      { encoding: "utf8" },
    ).trim();
    return seconds ? new Date(Number(seconds) * 1000).toISOString().slice(0, 10) : undefined;
  },
};
