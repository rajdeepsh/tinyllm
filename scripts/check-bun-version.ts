/**
 * Runs before `bun test` (see bunfig.toml). Tests are graded with the Bun
 * version in package.json, so a different major or minor version stops the
 * run; a different patch version only prints a warning.
 */

import pkg from "../package.json";

const required = pkg.packageManager.replace(/^bun@/, "");
const [reqMajor, reqMinor] = required.split(".");
const [major, minor] = Bun.version.split(".");

if (major !== reqMajor || minor !== reqMinor) {
  console.error(
    `\ntinyllm needs Bun ${required}, but this is Bun ${Bun.version}.\n` +
      `Install Bun ${required} as described in README.md, then run bun test again.\n`,
  );
  process.exit(1);
} else if (Bun.version !== required) {
  console.warn(`Note: tinyllm is graded with Bun ${required}; this is Bun ${Bun.version}.`);
}
