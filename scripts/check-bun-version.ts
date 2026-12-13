/**
 * Runs before `bun test` (see bunfig.toml). Tests are graded with the Bun
 * version in package.json, so any other version stops the run.
 */

import pkg from "../package.json";

const required = pkg.packageManager.replace(/^bun@/, "");

if (Bun.version !== required) {
  console.error(
    `\ntinyllm needs Bun ${required}, but this is Bun ${Bun.version}.\n` +
      `Install Bun ${required} as described in README.md, then run bun test again.\n`,
  );
  process.exit(1);
}
