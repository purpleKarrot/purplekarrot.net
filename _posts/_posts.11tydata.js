import { execFileSync } from "node:child_process";

export default {
  layout: "post",
  tags: ["posts"],
  eleventyComputed: {
    updated: ({ page }) => {
      const seconds = execFileSync(
        "git", ["log", "-1", "--format=%ct", "--", page.inputPath],
        { encoding: "utf8" },
      ).trim();
      return seconds ? new Date(Number(seconds) * 1000).toISOString().slice(0, 10) : undefined;
    },
  },
  permalink: (data) => `/blog/${data.page.fileSlug}.html`,
};
