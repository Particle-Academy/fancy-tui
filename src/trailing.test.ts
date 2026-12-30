import { it } from "node:test";
import assert from "node:assert/strict";
import { renderTerminalMarkdown } from "./markdown/terminal.js";
import { stripTrailingNewlines } from "./trailing.js";

// Agents write this text. A long run of blank lines in the middle once froze the terminal.
const RUN = "\n".repeat(60_000);

for (const [name, source] of [
  ["a code block", "```\na" + RUN + "b\n```"],
  ["html", "<pre>a" + RUN + "b</pre>"],
] as const) {
  it(`${name} with a long run of blank lines renders in linear time`, () => {
    const start = performance.now();
    const out = renderTerminalMarkdown(source);
    const took = performance.now() - start;
    assert.ok(took < 1_500, `took ${Math.round(took)} ms`);
    assert.ok(out.includes("a") && out.includes("b"));
  });
}

it("strips exactly the line ends at the end", () => {
  for (const text of ["", "\n", "a", "a\n\n", "\na\n b\n", "a \n"]) {
    assert.equal(stripTrailingNewlines(text), text.replace(/\n+$/, ""));
  }
});
