# tinyllm

A simplified LLM SDK with a deterministic, in-process fake server.

## Install

Install Bun 1.4.5, following [Bun's installation guide](https://bun.com/docs/installation), and make sure `bun` is on your PATH. Tests are graded with this exact version, so check that `bun --version` prints `1.4.5`.

tinyllm has no dependencies, so there is nothing else to install.

## Quick start

1. Create a `tests/` folder at the project root:
   ```bash
   mkdir tests
   ```

2. Add a test file whose name ends in `.test.ts`, for example `tests/example.test.ts`:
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

## Optional: editor support

`bun test` doesn't need this. If your editor shows errors such as `Cannot find module 'bun:test'`, add Bun's type definitions:

```bash
bun add -d @types/bun@1.4.5
```

and a `tsconfig.json` at the project root:

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "Preserve",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "types": ["bun"]
  }
}
```

Tests must still pass without these, on the unmodified tinyllm.
