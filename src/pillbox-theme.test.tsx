import assert from "node:assert/strict";
import { after, afterEach, it } from "node:test";
import React from "react";
import chalk from "chalk";
import { cleanup, render } from "./render-harness.js";
import { FancyTuiProvider, darkTheme } from "./theme.js";
import { Pillbox } from "./inputs.js";

// Ink colours through chalk, which writes no codes when stdout is not a terminal.
const level = chalk.level;
chalk.level = 3;
after(() => { chalk.level = level; });
afterEach(() => cleanup());

const pills = (theme = darkTheme) =>
  render(<FancyTuiProvider theme={theme}><Pillbox id="tags" value={["alpha"]} onChange={() => {}} inputValue="" onInputChange={() => {}} autoFocus={false} /></FancyTuiProvider>).lastFrame() ?? "";

it("a pill is cyan in the default theme, as it always was", () => {
  assert.ok(pills().includes(chalk.cyan("[alpha]")));
});

it("a pill follows the theme's primary colour", () => {
  const frame = pills({ ...darkTheme, colors: { ...darkTheme.colors, primary: "magenta" } });
  assert.ok(frame.includes(chalk.magenta("[alpha]")));
  assert.ok(!frame.includes(chalk.cyan("[alpha]")));
});
