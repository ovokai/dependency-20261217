// Just One More Dependency — a one-liner entry for make.fun.
// Zero dependencies, Node built-ins only (yes, the irony is the joke).

import { mkdirSync, writeFileSync, readFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// Step 1: The line itself. Candidates considered: an is-odd chaperone joke,
// a "400 friends in node_modules" joke, and a support-group joke. This one
// won: the arithmetic setup is tight and the applause image lands last.
const LINE =
  "Writing it myself was four lines; installing it was one — I saved three lines, and the 847 packages it brought are just there to applaud.";

// Step 2: Sanity-check the gate before writing anything: the entry must be
// a single non-empty line of 1–200 UTF-8 characters.
function validate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry length ${chars} is outside 1–200 characters`);
  }
  console.log(`[step 2] validated: single line, ${chars} characters`);
}

// Step 3: Resolve the output directory. The grader sets MAKEFUN_OUTPUT_DIR
// (a writable mount, since the repo dir itself may be read-only); fall back
// to /output, and if even that is not writable, to a local ./output folder.
function resolveOutDir(): string {
  const candidates = [
    process.env.MAKEFUN_OUTPUT_DIR,
    "/output",
    join(process.cwd(), "output"),
  ].filter((d): d is string => Boolean(d));
  for (const dir of candidates) {
    try {
      // mkdir recursive only — never delete or chmod the directory itself,
      // it may be a shared mount owned by the grader.
      mkdirSync(dir, { recursive: true });
      console.log(`[step 3] output directory ready: ${dir}`);
      return dir;
    } catch {
      console.log(`[step 3] ${dir} not usable, trying next candidate`);
    }
  }
  throw new Error("no writable output directory found");
}

// Step 4: Write entry.txt as UTF-8 and make the file world-readable (0644)
// so the scorer can read it regardless of which user runs this program.
function writeEntry(dir: string, line: string): string {
  const file = join(dir, "entry.txt");
  writeFileSync(file, line + "\n", "utf8");
  chmodSync(file, 0o644);
  console.log(`[step 4] wrote ${file} (mode 0644)`);
  return file;
}

// Step 5: Read the file back and verify it round-trips exactly, then print
// the line to stdout so a human running this sees the joke too.
function verify(file: string, line: string): void {
  const back = readFileSync(file, "utf8").replace(/\n$/, "");
  if (back !== line) {
    throw new Error("read-back mismatch: entry.txt does not match the line");
  }
  console.log("[step 5] read-back verified, contents match");
}

// Step 6: Run the whole pipeline in order.
function main(): void {
  console.log("[step 1] line chosen, starting pipeline");
  validate(LINE);
  const dir = resolveOutDir();
  const file = writeEntry(dir, LINE);
  verify(file, LINE);
  console.log("[step 6] done — printing the entry:");
  console.log(LINE);
}

main();
