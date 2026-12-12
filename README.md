# tinyllm

A simplified LLM SDK with a deterministic, in-process fake server, built for the CS4218 Milestone 1 unit testing project.

## Install

1. **Install Bun 1.4.5.** Bun is the runtime, package manager and test runner (homepage: [bun.com](https://bun.com)). Tests are graded with this exact version, so install it rather than the latest:

   macOS / Linux:
   ```bash
   curl -fsSL https://bun.com/install | bash -s "bun-v1.4.5"
   ```
   Windows (PowerShell):
   ```powershell
   iex "& {$(irm https://bun.com/install.ps1)} -Version 1.4.5"
   ```
   Then open a new terminal and check that `bun --version` prints `1.4.5`. If it says `command not found` (macOS / Linux), add these two lines to `~/.zshrc` (or `~/.bashrc`), then open a new terminal:
   ```bash
   export BUN_INSTALL="$HOME/.bun"
   export PATH="$BUN_INSTALL/bin:$PATH"
   ```

2. **Get tinyllm** and go into its folder:
   ```bash
   git clone https://github.com/rajdeepsh/tinyllm.git
   cd tinyllm
   ```

3. **Install the dependencies** at the exact versions in `bun.lock`:
   ```bash
   bun install --frozen-lockfile
   ```

## Quick start

1. Create a `tests/` folder at the project root:
   ```bash
   mkdir tests
   ```

2. Add a test file whose name ends in `.test.ts`, for example `tests/first.test.ts`:
   ```ts
   import { beforeEach, expect, test } from "bun:test";
   import { Tinyllm } from "tinyllm";
   import { countTokens } from "../src/tokens";
   import { server } from "../src/server";

   beforeEach(() => server.reset()); // every test starts with full rate-limit buckets

   test("a run of 5 letters counts as 2 tokens", () => {
     expect(countTokens("hello")).toBe(2);
   });

   test("a budget of 0 is rejected", () => {
     expect(() => new Tinyllm({ apiKey: "tl-build-4821abcd5", budget: 0 })).toThrow(TypeError);
   });
   ```

3. Run every test from the project root:
   ```bash
   bun test
   ```

The specification, submission steps and grading are on the [Milestone 1 page](https://rajdeepsh.github.io/tinyllm/).
